import { DoubleSide } from 'three';
import { Text } from '@react-three/drei';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import type { ThreeEvent } from '@react-three/fiber';
import type { EditorTrigger, EditorTriggerDisplayMode } from '../../types/editorTrigger';
import { CONTACT_TRIGGER_TYPES, TRIGGER_COLOR, gateConfig } from '../../types/editorTrigger';
import { useUiStore } from '../../stores/uiStore';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { useInteractionStore } from '../../stores/interactionStore';
import { evaluateTrigger } from './evaluateTrigger';
import { fireEditorTrigger } from './fireEditorTrigger';

// Phase 91 — renders Editor triggers. Edit Mode: selectable visual volumes (box / marker /
// debug). Normal play: a Rapier sensor per trigger that either fires on contact or, for
// E-press triggers, sets the interaction target (handled by InteractionHandler).

const TriggerMarker = ({ trigger, selected, displayMode, onSelect }: {
  trigger: EditorTrigger; selected: boolean; displayMode: EditorTriggerDisplayMode; onSelect: (id: string) => void;
}) => {
  const color = trigger.color ?? TRIGGER_COLOR[trigger.triggerType];
  const [sx, sy, sz] = trigger.size;
  const ev = displayMode === 'debug' ? evaluateTrigger(trigger) : null;
  const isGate = trigger.triggerType === 'travelGate' || trigger.triggerType === 'zoneGate';
  const gateTarget = isGate ? gateConfig(trigger).targetAreaId : undefined;
  const label = trigger.displayName || trigger.triggerType;
  const handle = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect(trigger.id); };
  return (
    <group position={trigger.position} onClick={handle}>
      {displayMode !== 'marker' && (
        <mesh position={[0, sy / 2, 0]}>
          <boxGeometry args={[sx, sy, sz]} />
          <meshBasicMaterial color={color} transparent opacity={selected ? 0.4 : 0.18} depthWrite={false} side={DoubleSide} />
        </mesh>
      )}
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[Math.max(sx, sz) / 2, Math.max(sx, sz) / 2 + 0.25, 24]} />
        <meshBasicMaterial color={color} transparent opacity={selected ? 0.95 : 0.6} side={DoubleSide} />
      </mesh>
      <Text position={[0, sy + 0.35, 0]} fontSize={0.24} color="#e2e8f0" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000">
        {gateTarget ? `${label} → ${gateTarget}` : `${label} · ${trigger.triggerType}`}
      </Text>
      {displayMode === 'debug' && ev && (
        <Text position={[0, sy + 0.68, 0]} fontSize={0.18} color={ev.active ? '#86efac' : '#fca5a5'} anchorX="center" anchorY="middle" outlineWidth={0.018} outlineColor="#000000">
          {ev.active ? '✓ active' : `✗ ${ev.reasons.join(', ')}`}
        </Text>
      )}
    </group>
  );
};

const TriggerSensor = ({ trigger }: { trigger: EditorTrigger }) => {
  const setTarget = useInteractionStore((s) => s.setTarget);
  const clearTarget = useInteractionStore((s) => s.clearTarget);
  const [sx, sy, sz] = trigger.size;
  const isContact = CONTACT_TRIGGER_TYPES.has(trigger.triggerType);
  return (
    <RigidBody type="fixed" colliders={false} position={trigger.position}>
      <CuboidCollider
        args={[sx / 2, sy / 2, sz / 2]}
        position={[0, sy / 2, 0]}
        sensor
        onIntersectionEnter={() => {
          if (isContact) fireEditorTrigger(trigger);
          else setTarget(trigger.id, 'editorTrigger', trigger.interactionLabel || trigger.triggerType);
        }}
        onIntersectionExit={() => { if (!isContact) clearTarget(trigger.id); }}
      />
    </RigidBody>
  );
};

export const EditableTriggerRenderer = ({ areaId }: { areaId: string }) => {
  const editMode = useUiStore((s) => s.editMode);
  const triggers = useEditorTriggerStore((s) => s.triggers);
  const displayMode = useEditorTriggerStore((s) => s.displayMode);
  const selectedTriggerId = useEditorTriggerStore((s) => s.selectedTriggerId);
  const selectTrigger = useEditorTriggerStore((s) => s.selectTrigger);
  const areaTriggers = triggers.filter((t) => t.zoneId === areaId);

  if (editMode) {
    // Edit mode shows every trigger (incl. disabled / play-hidden) so you can author them.
    return <>{areaTriggers.map((t) => (
      <TriggerMarker key={t.id} trigger={t} selected={selectedTriggerId === t.id} displayMode={displayMode} onSelect={selectTrigger} />
    ))}</>;
  }
  // Play mode: only enabled + play-visible triggers get a live sensor.
  return <>{areaTriggers
    .filter((t) => t.isEnabled !== false && t.isVisibleInPlayMode !== false)
    .map((t) => <TriggerSensor key={t.id} trigger={t} />)}</>;
};
