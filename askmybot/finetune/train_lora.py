"""
QLoRA / LoRA fine-tuning script for AskMyBot's tone, conciseness, and grounded refusal behavior.

Intended to run on a GPU environment (e.g., Google Colab free T4 GPU or local CUDA GPU).
Install training deps there:
    pip install torch transformers peft trl datasets accelerate bitsandbytes

Run:
    python finetune/train_lora.py --base-model Qwen/Qwen2.5-3B-Instruct --epochs 3
"""

from __future__ import annotations

import argparse
from pathlib import Path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Fine-tune a compact LLM adapter for AskMyBot")
    parser.add_argument(
        "--base-model",
        default="Qwen/Qwen2.5-3B-Instruct",
        help="Hugging Face instruct model ID",
    )
    parser.add_argument(
        "--dataset",
        default=str(Path(__file__).resolve().parent / "dataset.jsonl"),
        help="Path to ChatML JSONL dataset (`{\"messages\": [...]}`)",
    )
    parser.add_argument(
        "--output-dir",
        default=str(Path(__file__).resolve().parent / "askmybot-lora-adapter"),
        help="Directory to save the trained LoRA adapter",
    )
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--batch-size", type=int, default=2)
    parser.add_argument("--grad-accum", type=int, default=4)
    parser.add_argument("--max-seq-len", type=int, default=1024)
    parser.add_argument("--use-4bit", action="store_true", help="Enable QLoRA 4-bit quantization")
    return parser.parse_args()


def main() -> None:
    args = parse_args()

    try:
        import torch
        from datasets import load_dataset
        from peft import LoraConfig
        from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
        from trl import SFTConfig, SFTTrainer
    except ImportError as exc:
        raise SystemExit(
            f"Missing GPU training dependency ({exc}). Run this script on Colab T4 or install:\n"
            "  pip install torch transformers peft trl datasets accelerate bitsandbytes"
        ) from exc

    tokenizer = AutoTokenizer.from_pretrained(args.base_model)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    quant_config = None
    if args.use_4bit:
        quant_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_compute_dtype=torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16,
            bnb_4bit_use_double_quant=True,
        )

    model = AutoModelForCausalLM.from_pretrained(
        args.base_model,
        quantization_config=quant_config,
        device_map="auto",
        torch_dtype="auto",
    )

    lora_config = LoraConfig(
        r=16,
        lora_alpha=32,
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM",
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
    )

    dataset = load_dataset("json", data_files=args.dataset, split="train")

    def format_chat(example: dict) -> dict[str, str]:
        return {
            "text": tokenizer.apply_chat_template(
                example["messages"], tokenize=False, add_generation_prompt=False
            )
        }

    formatted = dataset.map(format_chat, remove_columns=dataset.column_names)

    sft_args = SFTConfig(
        output_dir=args.output_dir,
        num_train_epochs=args.epochs,
        per_device_train_batch_size=args.batch_size,
        gradient_accumulation_steps=args.grad_accum,
        learning_rate=args.lr,
        lr_scheduler_type="cosine",
        warmup_ratio=0.1,
        logging_steps=5,
        save_strategy="epoch",
        max_length=args.max_seq_len,
        fp16=not torch.cuda.is_bf16_supported(),
        bf16=torch.cuda.is_bf16_supported(),
        report_to="none",
    )

    trainer = SFTTrainer(
        model=model,
        args=sft_args,
        train_dataset=formatted,
        peft_config=lora_config,
        processing_class=tokenizer,
    )

    trainer.train()
    trainer.save_model(args.output_dir)
    tokenizer.save_pretrained(args.output_dir)
    print(f"Saved AskMyBot LoRA adapter to {args.output_dir}")


if __name__ == "__main__":
    main()
