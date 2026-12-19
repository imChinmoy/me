# Fine-Tuning AskMyBot (LoRA / QLoRA)

RAG keeps facts fresh and cited from **Qdrant Cloud** (`data/knowledge/*.md`). Fine-tuning teaches a compact instruct model **Chinmoy's crisp engineering tone, formatting (`•` bullets), and safe refusals** for out-of-scope questions.

## Files
- `dataset.jsonl` — 18 curated ChatML Q&A examples grounded in both resumes (technical, soft skills, projects, leadership, and refusal cases). Expand this to 80–150 pairs with your own phrasing and STAR stories for best results.
- `train_lora.py` — Ready-to-run PEFT + TRL `SFTTrainer` LoRA/QLoRA script targeting `Qwen/Qwen2.5-3B-Instruct` (or `meta-llama/Llama-3.2-3B-Instruct`).

## Run on a GPU (Colab T4 or local CUDA)
```bash
pip install torch transformers peft trl datasets accelerate bitsandbytes
python finetune/train_lora.py --base-model Qwen/Qwen2.5-3B-Instruct --use-4bit --epochs 3
```

## Serving the Fine-Tuned Model
1. Push the merged adapter to Hugging Face Hub or serve locally via **vLLM / Ollama / TGI** (OpenAI-compatible endpoint).
2. Point `askmybot/src/askmybot/llm.py` at your served model ID (or keep Groq `llama-3.3-70b-versatile` for zero-cost ultra-low-latency RAG in production).
