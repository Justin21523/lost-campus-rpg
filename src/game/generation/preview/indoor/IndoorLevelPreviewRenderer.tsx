import { Text } from '@react-three/drei';
import type { IndoorLevelDraft } from '../../../../types/indoorLevel';
import { GeneratedRenderContext } from '../renderContext';
import { useWorldPreviewStore } from '../../../../stores/worldPreviewStore';
import { useGeneratedRenderMode } from '../renderContext';
import { GeneratedDecorationPreviewRenderer } from '../GeneratedDecorationPreviewRenderer';
import { GeneratedNPCPreviewRenderer } from '../GeneratedNPCPreviewRenderer';
import { IndoorFloorPreviewRenderer } from './IndoorFloorPreviewRenderer';
import { IndoorStairwellPreviewRenderer } from './IndoorStairwellPreviewRenderer';
import { EditableScenery } from '../../../edit/EditableScenery';
import { objKey } from '../../../edit/sceneEditMerge';
import { usePlayerStore } from '../../../../stores/playerStore';

const ORIGIN: [number, number, number] = [0, 0, 0];

// Phase 53 — orchestrates a full indoor level. Floors + stairwells provide the
// physical walkable geometry; shared per-entity renderers are reused, offset to
// the elevation of their owning floor (entity.zoneId === floorId).

function FloorGroup({
  level,
  floorId,
  children,
}: {
  level: IndoorLevelDraft;
  floorId: string;
  children: React.ReactNode;
}) {
  const floor = level.floors.find((f) => f.id === floorId);
  return <group position={[0, floor?.elevation ?? 0, 0]}>{children}</group>;
}

const IndoorBody = ({ level }: { level: IndoorLevelDraft }) => {
  const { runtime } = useGeneratedRenderMode();
  const overlays = useWorldPreviewStore((s) => s.overlays);
  const showOpenings = runtime ? false : overlays.openings;
  const areaId = usePlayerStore((s) => s.currentAreaId);

  return (
    <group>
      {level.floors.map((floor) => (
        <IndoorFloorPreviewRenderer key={floor.id} level={level} floor={floor} />
      ))}

      {level.stairwells.map((s) => (
        <IndoorStairwellPreviewRenderer key={s.id} level={level} stairwell={s} />
      ))}

      {/* Floor opening outlines (debug) */}
      {showOpenings &&
        level.floorOpenings.map((o) => {
          const floor = level.floors.find((f) => f.id === o.floorId);
          const y = floor?.elevation ?? 0;
          return (
            <mesh key={o.id} position={[o.rect.x, y + 0.05, o.rect.z]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[o.rect.w, o.rect.d]} />
              <meshBasicMaterial color="#f87171" wireframe />
            </mesh>
          );
        })}

      {/* Shared per-entity renderers, offset to their floor's elevation */}
      {level.decorations.map((d) => (
        <FloorGroup key={d.id} level={level} floorId={d.zoneId}>
          <EditableScenery objKey={objKey(areaId, 'decoration', `gen_${d.id}`)} base={{ position: d.position, rotation: ORIGIN, scale: 1 }}>
            <GeneratedDecorationPreviewRenderer decoration={{ ...d, position: ORIGIN }} />
          </EditableScenery>
        </FloorGroup>
      ))}
      {level.npcs.map((n) => (
        <FloorGroup key={n.id} level={level} floorId={n.zoneId}>
          <EditableScenery objKey={objKey(areaId, 'npc', `gen_${n.id}`)} base={{ position: n.position, rotation: ORIGIN, scale: 1 }}>
            <GeneratedNPCPreviewRenderer npc={{ ...n, position: ORIGIN }} />
          </EditableScenery>
        </FloorGroup>
      ))}

      {/* Locked doors */}
      {level.lockedDoors.map((door) => {
        const floor = level.floors.find((f) => f.id === door.floorId);
        const [x, , z] = door.position;
        const y = (floor?.elevation ?? 0) + (door.position[1] || 0);
        return (
          <EditableScenery key={door.id} objKey={objKey(areaId, 'trigger', `gen_door_${door.id}`)} base={{ position: [x, y, z], rotation: ORIGIN, scale: 1 }}>
            <mesh position={[0, 1, 0]} castShadow>
              <boxGeometry args={[1.2, 2, 0.3]} />
              <meshStandardMaterial color="#92400e" />
            </mesh>
            <Text position={[0, 2.4, 0]} fontSize={0.3} color="#fdba74" anchorX="center" anchorY="middle" outlineWidth={0.015} outlineColor="#000">
              {`🔒 ${door.label}`}
            </Text>
          </EditableScenery>
        );
      })}

      {/* Exploration points */}
      {level.explorationPoints.map((e) => {
        const floor = level.floors.find((f) => f.id === e.zoneId);
        const [x, , z] = e.position;
        const y = (floor?.elevation ?? 0) + (e.position[1] || 0);
        return (
          <EditableScenery key={e.id} objKey={objKey(areaId, 'trigger', `gen_exp_${e.id}`)} base={{ position: [x, y, z], rotation: ORIGIN, scale: 1 }}>
            <mesh position={[0, 0.6, 0]} rotation={[0, Math.PI / 4, 0]}>
              <octahedronGeometry args={[0.4, 0]} />
              <meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.5} />
            </mesh>
            <Text position={[0, 1.4, 0]} fontSize={0.28} color="#fef08a" anchorX="center" anchorY="middle" outlineWidth={0.015} outlineColor="#000">
              {`◇ ${e.label}`}
            </Text>
          </EditableScenery>
        );
      })}

      {/* Yokai spawn markers (preview only — runtime uses the real spawn system) */}
      {!runtime &&
        level.yokaiSpawns.map((s) => {
          const floor = level.floors.find((f) => f.id === s.zoneId);
          const c = floor ? { x: (floor.bounds.minX + floor.bounds.maxX) / 2, z: (floor.bounds.minZ + floor.bounds.maxZ) / 2 } : { x: 0, z: 0 };
          const pos = s.position ?? [c.x, (floor?.elevation ?? 0), c.z];
          return (
            <group key={s.id} position={[pos[0], pos[1], pos[2]]}>
              <mesh position={[0, 0.9, 0]}>
                <sphereGeometry args={[0.6, 12, 12]} />
                <meshStandardMaterial color="#a78bfa" transparent opacity={0.55} emissive="#7c3aed" emissiveIntensity={0.4} />
              </mesh>
              <Text position={[0, 2, 0]} fontSize={0.3} color="#ddd6fe" anchorX="center" anchorY="middle" outlineWidth={0.015} outlineColor="#000">
                {`👻 ${s.yokaiNameHint}`}
              </Text>
            </group>
          );
        })}

      {/* Boss gate */}
      {level.bossGate && (() => {
        const floor = level.floors.find((f) => f.id === level.bossGate!.floorId);
        const [x, , z] = level.bossGate.position;
        const y = (floor?.elevation ?? 0) + (level.bossGate.position[1] || 0);
        return (
          <group position={[x, y, z]}>
            <mesh position={[0, 1.5, 0]}>
              <torusGeometry args={[1.2, 0.2, 12, 24]} />
              <meshStandardMaterial color="#ef4444" emissive="#b91c1c" emissiveIntensity={0.6} />
            </mesh>
            <Text position={[0, 3.2, 0]} fontSize={0.34} color="#fecaca" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000">
              {`☠ ${level.bossGate.label}`}
            </Text>
          </group>
        );
      })()}
    </group>
  );
};

export const IndoorLevelPreviewRenderer = ({
  level,
  runtime = false,
}: {
  level: IndoorLevelDraft;
  runtime?: boolean;
}) => (
  <GeneratedRenderContext.Provider value={{ runtime }}>
    <IndoorBody level={level} />
  </GeneratedRenderContext.Provider>
);
