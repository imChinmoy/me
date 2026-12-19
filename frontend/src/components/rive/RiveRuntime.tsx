import { useRive, useStateMachineInput } from '@rive-app/react-canvas';
import { useEffect } from 'react';

export interface RiveRuntimeProps {
  src: string;
  artboard: string;
  stateMachine: string;
  inputName?: string;
  inputValue?: boolean | number;
  paused: boolean;
  className?: string;
  onError: () => void;
}

export default function RiveRuntime({
  src,
  artboard,
  stateMachine,
  inputName,
  inputValue,
  paused,
  className,
  onError,
}: RiveRuntimeProps) {
  const { rive, RiveComponent } = useRive({
    src,
    artboard,
    stateMachines: stateMachine,
    autoplay: !paused,
    onLoadError: () => onError(),
  });

  const input = useStateMachineInput(
    rive,
    stateMachine,
    inputName ?? ''
  );

  useEffect(() => {
    if (!rive) return;
    if (paused) {
      rive.pause();
    } else {
      rive.play();
    }
  }, [rive, paused]);

  useEffect(() => {
    if (!input || inputValue === undefined) return;
    if (typeof inputValue === 'boolean' || typeof inputValue === 'number') {
      input.value = inputValue;
    }
  }, [input, inputValue]);

  return <RiveComponent className={className} />;
}
