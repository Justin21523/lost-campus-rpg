import { DoubleSide } from 'three';
import { Text } from '@react-three/drei';
import type { EditorSpiritSpawnRule, EditorSpawnDisplayMode } from '../../types/editorSpirit';
import type { SpiritSpawnBehaviorType } from '../../types/worldContent';
import { useEditorSpiritStore } from '../../stores/editorSpiritStore';
import { useUiStore } from '../../stores/uiStore';
import { CullGate } from '../render/CullGate';
import { getSpiritDefinition } from '../../data/spiritDefinitions';
import { EncounterTrigger } from '../interaction/EncounterTrigger';
import { SpiritPlaceholder } from '../spirit/SpiritPlaceholder';
import { SpiritRenderer } from '../spirit/SpiritRenderer';
import { evaluateSpawnRule } from '../spirit/evaluateSpawnRule';
import { EditablePlacement, ProxyBox } from '../edit/EditablePlacement';
import { objKey } from '../edit/sceneEditMerge';

// Phase 89 / fix — renders Editor spawn rules. Each rule is wrapped in EditablePlacement so
// it is selectable + move/rotate/scale-able with the shared gizmo (and editable in the
// inspector). In normal play it dispatches by behaviorType once its conditions pass.

const SPAWN_COLOR: Record<string, string> = {
  visible: '#e879f9', hidden: '#64748b', random: '#38bdf8', quest: '#fbbf24', event: '#a855f7', boss: '#b91c1c',
};
const isCombat = (b: SpiritSpawnBehaviorType) => b === 'hostile' || b === 'boss';
const ruleName = (r: EditorSpiritSpawnRule) => getSpiritDefinition(r.spiritId)?.commonEnglishName ?? r.name ?? r.spiritId;

// Edit-mode visual (shown by EditableObject at the merged transform). Honours displayMode.
const EditVisual = ({ rule, displayMode }: { rule: EditorSpiritSpawnRule; displayMode: EditorSpawnDisplayMode }) => {
  const color = SPAWN_COLOR[rule.spawnType] ?? '#e879f9';
  const name = ruleName(rule);
  const ev = displayMode === 'debug' ? evaluateSpawnRule(rule) : null;
  return (
    <group>
      {displayMode !== 'marker' && (
        <SpiritRenderer spiritId={rule.spiritId} purpose="field" labelOverride={name} motion={rule.animation} colorOverride={rule.color} />
      )}
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.72, 20]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} side={DoubleSide} />
      </mesh>
      {displayMode !== 'stub' && (
        <Text position={[0, 2.0, 0]} fontSize={0.22} color="#e2e8f0" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000">
          {`${name} · ${rule.spawnType}/${rule.behaviorType}`}
        </Text>
      )}
      {displayMode === 'debug' && ev && (
        <Text position={[0, 2.32, 0]} fontSize={0.18} color={ev.active ? '#86efac' : '#fca5a5'} anchorX="center" anchorY="middle" outlineWidth={0.018} outlineColor="#000000">
          {ev.active ? '✓ active' : `✗ ${ev.reasons.join(', ')}`}
        </Text>
      )}
    </group>
  );
};

export const EditableSpiritSpawnRenderer = ({ areaId }: { areaId: string }) => {
  const rules = useEditorSpiritStore((s) => s.rules);
  const displayMode = useEditorSpiritStore((s) => s.displayMode);
  const editMode = useUiStore((s) => s.editMode);
  const areaRules = rules.filter((r) => r.zoneId === areaId);

  // In play, authored/imported spirit are gated by the global animated-character BUDGET (the hard
  // defence against GPU out-of-memory) but with a generous cull distance, so in a normal area the
  // near ones all show and stay in sync with edit mode; only when the total exceeds the budget are
  // the farthest capped. Edit mode shows every one for authoring.
  return (
    <>
      {areaRules.map((rule) => {
        const placement = (
        <EditablePlacement
          key={rule.id}
          objKey={objKey(areaId, 'spirit', rule.id)}
          basePosition={rule.position}
          proxy={<ProxyBox size={[1, 1.6, 1]} color={SPAWN_COLOR[rule.spawnType] ?? '#e879f9'} />}
          editVisual={<EditVisual rule={rule} displayMode={displayMode} />}
          render={(m) => {
            if (!evaluateSpawnRule(rule).active) return null;
            const name = ruleName(rule);
            // Apply the FULL merged transform (position + rotation + scale) so play looks
            // exactly like edit mode (the gizmo edits are saved into the override).
            const inner = isCombat(rule.behaviorType) ? (
              <EncounterTrigger
                enemyId={rule.encounterId || rule.spiritId}
                position={[0, 0, 0]}
                label={`${rule.interactionLabel || 'Hostile'} ${name} [E]`}
                level={rule.level}
                boss={rule.behaviorType === 'boss'}
                visual={<SpiritRenderer spiritId={rule.spiritId} purpose="field" labelOverride={name} motion={rule.animation} colorOverride={rule.color} showLabel={false} />}
              />
            ) : (
              <SpiritPlaceholder
                spiritId={rule.spiritId}
                name={name}
                position={[0, 0, 0]}
                color={rule.color}
                motion={rule.animation}
                promptVerb={rule.interactionLabel}
              />
            );
            return <group position={m.position} rotation={m.rotation} scale={m.scale}>{inner}</group>;
          }}
        />
        );
        return editMode ? placement : (
          <CullGate key={rule.id} id={`eyk_${rule.id}`} position={rule.position}>{placement}</CullGate>
        );
      })}
    </>
  );
};
