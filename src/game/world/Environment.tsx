import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { SEED_NPCS } from '../../data/npcs';
import { SEED_ITEMS } from '../../data/items';
import { SEED_DOORS } from '../../data/doors';
import { Interactable } from '../interaction/Interactable';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useDoorStore } from '../../stores/doorStore';
import { useQuestStore } from '../../stores/questStore';
import { usePlayerStore } from '../../stores/playerStore';
import { SEED_BOSS_ENCOUNTERS } from '../../data/encounters';
import { EncounterTrigger } from '../interaction/EncounterTrigger';
import { BossEncounterTrigger } from '../interaction/BossEncounterTrigger';
import { YokaiPlaceholder } from '../yokai/YokaiPlaceholder';
import { ZoneGate } from './ZoneGate';

// Shared floor, different color per zone
const ZoneFloor = ({ color }: { color: string }) => (
  <RigidBody type="fixed" colliders={false}>
    <CuboidCollider args={[25, 0.1, 25]} position={[0, -0.1, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[50, 50]} />
      <meshStandardMaterial color={color} />
    </mesh>
  </RigidBody>
);

// Simple greybox building
const Building = ({
  position,
  color = '#a0a0a0',
}: {
  position: [number, number, number];
  color?: string;
}) => (
  <RigidBody type="fixed" position={position}>
    <CuboidCollider args={[2.5, 2.5, 2.5]} />
    <mesh castShadow receiveShadow>
      <boxGeometry args={[5, 5, 5]} />
      <meshStandardMaterial color={color} />
    </mesh>
  </RigidBody>
);

// Zone label floating above origin
const ZoneLabel = ({ name }: { name: string }) => (
  <Text position={[0, 6, 0]} fontSize={0.6} color="white" anchorX="center" anchorY="middle">
    {name}
  </Text>
);

// ---- Zone: Central Courtyard ----
const CentralCourtyardEnv = () => {
  const isPickedUp = useInventoryStore((state) => state.isPickedUp);
  const isDoorUnlocked = useDoorStore((state) => state.isUnlocked);
  const questStatus = useQuestStore(
    (state) => state.getQuestById('quest_unlock_old_library')?.status
  );
  const bossQuestStatus = useQuestStore(
    (state) => state.getQuestById('quest_clear_old_library_warden')?.status
  );
  const libraryGateLocked = questStatus !== 'Completed';
  const shrineGateLocked = bossQuestStatus !== 'Completed';

  return (
    <>
      <ZoneFloor color="#808080" />
      <Building position={[-10, 2.5, -10]} />
      <Building position={[10, 2.5, -10]} />

      {/* Researcher Mina */}
      <Interactable
        id={SEED_NPCS[0].id}
        type="npc"
        label={`Talk to ${SEED_NPCS[0].name}`}
        position={[5, 1, 5]}
        isSolid
        colliderArgs={[0.5, 1, 0.5]}
      >
        <mesh castShadow>
          <capsuleGeometry args={[0.5, 1, 4, 8]} />
          <meshStandardMaterial color="#22c55e" />
        </mesh>
        <Text position={[0, 1.2, 0]} fontSize={0.3} color="white" anchorX="center" anchorY="middle">
          {SEED_NPCS[0].name}
        </Text>
      </Interactable>

      {/* Whisper (Research Guide) */}
      <Interactable
        id={SEED_NPCS[1].id}
        type="npc"
        label={`Talk to ${SEED_NPCS[1].name}`}
        position={[-5, 1, 5]}
        isSolid
        colliderArgs={[0.5, 1, 0.5]}
      >
        <mesh castShadow>
          <capsuleGeometry args={[0.5, 1, 4, 8]} />
          <meshStandardMaterial color="#e2e8f0" transparent opacity={0.85} />
        </mesh>
        <Text position={[0, 1.2, 0]} fontSize={0.3} color="white" anchorX="center" anchorY="middle">
          {SEED_NPCS[1].name}
        </Text>
      </Interactable>

      {/* Rusty Key */}
      {!isPickedUp(SEED_ITEMS[0].id) && (
        <Interactable
          id={SEED_ITEMS[0].id}
          type="item"
          label={`Pick up ${SEED_ITEMS[0].name}`}
          position={[-5, 0.5, -5]}
        >
          <mesh castShadow>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.8} />
          </mesh>
          <Text position={[0, 0.6, 0]} fontSize={0.25} color="#fdba74" anchorX="center" anchorY="middle">
            {SEED_ITEMS[0].name}
          </Text>
        </Interactable>
      )}

      {/* Library Door */}
      {!isDoorUnlocked('door_old_library') ? (
        <Interactable
          id="door_old_library"
          type="door"
          label="Locked Library Door"
          position={SEED_DOORS[0].position}
          isSolid
          colliderArgs={[1, 2, 0.1]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2, 4, 0.2]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <Text position={[0, 2.5, 0]} fontSize={0.3} color="#fca5a5" anchorX="center" anchorY="middle">
            Locked Library Door
          </Text>
        </Interactable>
      ) : (
        <RigidBody type="fixed" position={SEED_DOORS[0].position} colliders={false}>
          <CuboidCollider args={[1, 2, 0.1]} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2, 4, 0.2]} />
            <meshStandardMaterial color="#4ade80" />
          </mesh>
          <Text position={[0, 2.5, 0]} fontSize={0.3} color="#86efac" anchorX="center" anchorY="middle">
            Old Library Entrance (Open)
          </Text>
        </RigidBody>
      )}

      {/* Yokai */}
      <YokaiPlaceholder yokaiId="yokai_noko_placeholder" name="Noko" position={[8, 0.5, 3]} color="#a3e635" />
      <YokaiPlaceholder yokaiId="yokai_roughraff_placeholder" name="Roughraff" position={[-8, 0.5, 3]} color="#f87171" />

      {/* Hostile encounter placeholder */}
      <EncounterTrigger
        enemyId="yokai_komasan_placeholder"
        position={[0, 1, 15]}
        label="Hostile Campus Shade [E]"
      />

      {/* Zone Gates — north/east/south/west edges */}
      <ZoneGate
        targetAreaId="area_old_library_entrance"
        label="Old Library Entrance"
        position={[0, 2, -22]}
        isLocked={libraryGateLocked}
      />
      <ZoneGate targetAreaId="area_school_entrance" label="School Entrance" position={[22, 2, 0]} />
      <ZoneGate
        targetAreaId="area_shrine_path"
        label="Shrine Path"
        position={[0, 2, 22]}
        isLocked={shrineGateLocked}
      />
      <ZoneGate targetAreaId="area_shopping_street" label="Shopping Street" position={[-22, 2, 0]} />
    </>
  );
};

// ---- Zone: Old Library Entrance ----
const OldLibraryEntranceEnv = () => {
  const boss = SEED_BOSS_ENCOUNTERS[0];

  return (
    <>
      <ZoneFloor color="#4a3728" />
      <Building position={[-8, 2.5, -8]} color="#5c4a3a" />
      <Building position={[8, 2.5, -8]} color="#5c4a3a" />
      <ZoneLabel name="Old Library Entrance" />
      <BossEncounterTrigger boss={boss} position={[0, 1.2, -7]} />
      <ZoneGate targetAreaId="area_central_courtyard" label="Central Courtyard" position={[0, 2, 15]} />
    </>
  );
};

// ---- Zone: School Entrance ----
const SchoolEntranceEnv = () => (
  <>
    <ZoneFloor color="#d1d5db" />
    <Building position={[-10, 2.5, -10]} color="#9ca3af" />
    <Building position={[10, 2.5, -10]} color="#9ca3af" />
    <Building position={[0, 2.5, -18]} color="#6b7280" />
    <ZoneLabel name="School Entrance" />
    <ZoneGate targetAreaId="area_central_courtyard" label="Central Courtyard" position={[-15, 2, 0]} />
  </>
);

// ---- Zone: Shrine Path ----
const ShrinePathEnv = () => (
  <>
    <ZoneFloor color="#1a2e1a" />
    <Building position={[-10, 2.5, -5]} color="#2d4a2d" />
    <Building position={[10, 2.5, -5]} color="#2d4a2d" />
    <ZoneLabel name="Shrine Path" />
    <ZoneGate targetAreaId="area_central_courtyard" label="Central Courtyard" position={[0, 2, -15]} />
  </>
);

// ---- Zone: Shopping Street ----
const ShoppingStreetEnv = () => (
  <>
    <ZoneFloor color="#2d1f3d" />
    <Building position={[-8, 2.5, -8]} color="#4c3575" />
    <Building position={[8, 2.5, -8]} color="#4c3575" />
    <Building position={[-8, 2.5, 8]} color="#4c3575" />
    <ZoneLabel name="Shopping Street" />
    <ZoneGate targetAreaId="area_central_courtyard" label="Central Courtyard" position={[15, 2, 0]} />
    <EncounterTrigger
      enemyId="yokai_roughraff_placeholder"
      position={[0, 1, 8]}
      label="Hostile Alley Glitch [E]"
    />
  </>
);

// ---- Main Environment: picks zone by currentAreaId ----
export const Environment = () => {
  const currentAreaId = usePlayerStore((state) => state.currentAreaId);

  return (
    // key ensures full physics remount when zone changes
    <group key={currentAreaId}>
      {currentAreaId === 'area_central_courtyard' && <CentralCourtyardEnv />}
      {currentAreaId === 'area_old_library_entrance' && <OldLibraryEntranceEnv />}
      {currentAreaId === 'area_school_entrance' && <SchoolEntranceEnv />}
      {currentAreaId === 'area_shrine_path' && <ShrinePathEnv />}
      {currentAreaId === 'area_shopping_street' && <ShoppingStreetEnv />}
    </group>
  );
};
