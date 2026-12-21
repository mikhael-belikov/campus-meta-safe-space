import { BlobMesh } from './BlobMesh';
import { BlobEyes } from './BlobEyes';

interface Props {
  position?: [number, number, number];
}

export function BlobCharacter({ position = [0, 0, 0] }: Props) {
  return (
    <group position={position}>
      <BlobMesh />
      <BlobEyes />
    </group>
  );
}
