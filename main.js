import * as THREE from "https://unpkg.com/three@0.158.0/build/three.module.js";

const hud = {
  wanted: document.getElementById("wanted"),
  time: document.getElementById("time"),
  radio: document.getElementById("radio"),
  mission: document.getElementById("mission"),
  speed: document.getElementById("speed"),
  mode: document.getElementById("mode"),
  health: document.getElementById("health"),
  ammo: document.getElementById("ammo"),
  cash: document.getElementById("cash"),
};

const loading = document.getElementById("loading");
const notification = document.getElementById("notification");
const minimap = document.getElementById("minimap");
const mapCtx = minimap.getContext("2d");

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0d1b2a, 200, 1400);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 3000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const clock = new THREE.Clock();

const hemisphere = new THREE.HemisphereLight(0xcfe7ff, 0x23395d, 0.9);
scene.add(hemisphere);
const sun = new THREE.DirectionalLight(0xfff4d6, 1.1);
sun.position.set(200, 350, 100);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(2200, 2200),
  new THREE.MeshStandardMaterial({ color: 0x1f2e3a })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x2b2b2b });
const sidewalkMaterial = new THREE.MeshStandardMaterial({ color: 0x3a4c5a });

const city = new THREE.Group();
scene.add(city);

const blockSize = 120;
const roadWidth = 26;
const cityRadius = 7;

const buildingGeometry = new THREE.BoxGeometry(1, 1, 1);
const buildingMaterial = new THREE.MeshStandardMaterial({ color: 0x5c7aa2 });
const buildingMesh = new THREE.InstancedMesh(buildingGeometry, buildingMaterial, 600);
buildingMesh.castShadow = true;
buildingMesh.receiveShadow = true;

let buildingIndex = 0;
const buildings = [];

for (let x = -cityRadius; x <= cityRadius; x += 1) {
  for (let z = -cityRadius; z <= cityRadius; z += 1) {
    const centerX = x * blockSize;
    const centerZ = z * blockSize;

    const road = new THREE.Mesh(
      new THREE.BoxGeometry(blockSize + roadWidth, 1, roadWidth),
      roadMaterial
    );
    road.position.set(centerX, 0.5, centerZ);
    road.receiveShadow = true;
    city.add(road);

    const roadCross = new THREE.Mesh(
      new THREE.BoxGeometry(roadWidth, 1, blockSize + roadWidth),
      roadMaterial
    );
    roadCross.position.set(centerX, 0.5, centerZ);
    roadCross.receiveShadow = true;
    city.add(roadCross);

    const sidewalk = new THREE.Mesh(
      new THREE.BoxGeometry(blockSize - roadWidth, 2, blockSize - roadWidth),
      sidewalkMaterial
    );
    sidewalk.position.set(centerX, 1, centerZ);
    sidewalk.receiveShadow = true;
    city.add(sidewalk);

    const lotCount = 6;
    for (let i = 0; i < lotCount; i += 1) {
      const width = 14 + Math.random() * 26;
      const depth = 14 + Math.random() * 26;
      const height = 20 + Math.random() * 120;
      const offsetX = (Math.random() - 0.5) * (blockSize - roadWidth * 1.4);
      const offsetZ = (Math.random() - 0.5) * (blockSize - roadWidth * 1.4);

      const matrix = new THREE.Matrix4();
      matrix.compose(
        new THREE.Vector3(centerX + offsetX, height / 2 + 2, centerZ + offsetZ),
        new THREE.Quaternion(),
        new THREE.Vector3(width, height, depth)
      );
      buildingMesh.setMatrixAt(buildingIndex, matrix);
      buildings.push({
        position: new THREE.Vector3(centerX + offsetX, height / 2 + 2, centerZ + offsetZ),
        width,
        depth,
      });
      buildingIndex += 1;
      if (buildingIndex >= buildingMesh.count) {
        break;
      }
    }
  }
}

buildingMesh.instanceMatrix.needsUpdate = true;
city.add(buildingMesh);

const safehouse = new THREE.Mesh(
  new THREE.CylinderGeometry(12, 12, 6, 32),
  new THREE.MeshStandardMaterial({ color: 0x2ed9a3, emissive: 0x0c2c1f })
);
safehouse.position.set(blockSize * 2.5, 3, blockSize * -2.5);
safehouse.castShadow = true;
scene.add(safehouse);

const missionMarkers = [
  new THREE.Vector3(blockSize * -3.2, 2, blockSize * 2.6),
  new THREE.Vector3(blockSize * 4.5, 2, blockSize * 4.1),
  new THREE.Vector3(blockSize * -4.4, 2, blockSize * -4.8),
];

const markerMeshes = missionMarkers.map((position) => {
  const marker = new THREE.Mesh(
    new THREE.TorusGeometry(10, 2, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0x2f1b00 })
  );
  marker.rotation.x = Math.PI / 2;
  marker.position.copy(position);
  scene.add(marker);
  return marker;
});

const car = new THREE.Group();
const carBody = new THREE.Mesh(
  new THREE.BoxGeometry(18, 6, 32),
  new THREE.MeshStandardMaterial({ color: 0xe63946 })
);
carBody.position.y = 5;
carBody.castShadow = true;
car.add(carBody);

const cabin = new THREE.Mesh(
  new THREE.BoxGeometry(14, 5, 12),
  new THREE.MeshStandardMaterial({ color: 0x1d3557 })
);
cabin.position.set(0, 9, -4);
cabin.castShadow = true;
car.add(cabin);

const wheelGeometry = new THREE.CylinderGeometry(3.2, 3.2, 2.4, 18);
const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x111111 });
const wheelPositions = [
  [-7.5, 2.8, 10],
  [7.5, 2.8, 10],
  [-7.5, 2.8, -10],
  [7.5, 2.8, -10],
];
wheelPositions.forEach((pos) => {
  const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(pos[0], pos[1], pos[2]);
  wheel.castShadow = true;
  car.add(wheel);
});

car.position.set(0, 0, 0);
scene.add(car);

const avatar = new THREE.Mesh(
  new THREE.CapsuleGeometry(3, 8, 4, 8),
  new THREE.MeshStandardMaterial({ color: 0xf4d35e })
);
avatar.position.set(0, 6, -18);
avatar.castShadow = true;
scene.add(avatar);

const player = {
  position: car.position,
  onFootPosition: avatar.position,
  velocity: new THREE.Vector3(),
  heading: 0,
  inCar: true,
  speed: 0,
  health: 100,
  cash: 0,
  ammo: 24,
  lastShot: 0,
};

const pedestrians = [];
const pedestrianGeometry = new THREE.SphereGeometry(4, 16, 16);
const pedestrianMaterial = new THREE.MeshStandardMaterial({ color: 0x8ecae6 });

for (let i = 0; i < 30; i += 1) {
  const ped = new THREE.Mesh(pedestrianGeometry, pedestrianMaterial);
  ped.position.set(
    (Math.random() - 0.5) * blockSize * cityRadius * 1.6,
    4,
    (Math.random() - 0.5) * blockSize * cityRadius * 1.6
  );
  ped.castShadow = true;
  ped.userData = {
    target: ped.position.clone(),
    speed: 8 + Math.random() * 6,
  };
  pedestrians.push(ped);
  scene.add(ped);
}

const pickups = [];
const pickupGeometry = new THREE.IcosahedronGeometry(4, 0);
const pickupMaterial = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x042f2e });

for (let i = 0; i < 18; i += 1) {
  const pickup = new THREE.Mesh(pickupGeometry, pickupMaterial);
  pickup.position.set(
    (Math.random() - 0.5) * blockSize * cityRadius * 1.7,
    4,
    (Math.random() - 0.5) * blockSize * cityRadius * 1.7
  );
  pickup.castShadow = true;
  pickups.push(pickup);
  scene.add(pickup);
}

const policeCars = [];
const policeMaterial = new THREE.MeshStandardMaterial({ color: 0x1a73e8 });
const trafficCars = [];
const trafficMaterial = new THREE.MeshStandardMaterial({ color: 0xf97316 });

function spawnPolice(count) {
  while (policeCars.length < count) {
    const unit = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(18, 6, 32), policeMaterial);
    body.position.y = 5;
    body.castShadow = true;
    unit.add(body);
    const light = new THREE.Mesh(
      new THREE.BoxGeometry(6, 2, 6),
      new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0x33000d })
    );
    light.position.set(0, 10, -8);
    unit.add(light);
    unit.position.set(
      player.position.x + (Math.random() - 0.5) * 200,
      0,
      player.position.z + (Math.random() - 0.5) * 200
    );
    scene.add(unit);
    policeCars.push({
      mesh: unit,
      velocity: new THREE.Vector3(),
    });
  }
}

function spawnTraffic(count) {
  while (trafficCars.length < count) {
    const unit = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(18, 6, 32), trafficMaterial);
    body.position.y = 5;
    body.castShadow = true;
    unit.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(14, 5, 10), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    cabin.position.set(0, 9, -4);
    unit.add(cabin);
    unit.position.set(
      (Math.random() - 0.5) * blockSize * cityRadius * 1.2,
      0,
      (Math.random() - 0.5) * blockSize * cityRadius * 1.2
    );
    unit.userData = {
      direction: Math.random() > 0.5 ? 1 : -1,
      axis: Math.random() > 0.5 ? "x" : "z",
      speed: 30 + Math.random() * 20,
    };
    scene.add(unit);
    trafficCars.push(unit);
  }
}

const missions = [
  {
    name: "Pickup run",
    description: "Reach the orange checkpoint.",
    type: "checkpoint",
    reward: 200,
  },
  {
    name: "Hot delivery",
    description: "Deliver to the second checkpoint without slowing down.",
    type: "speed",
    reward: 350,
  },
  {
    name: "Getaway",
    description: "Lose the cops and reach the final checkpoint.",
    type: "escape",
    reward: 500,
  },
  {
    name: "Supply sweep",
    description: "Collect 3 green drops.",
    type: "collect",
    reward: 450,
  },
  {
    name: "Courier rush",
    description: "Reach the checkpoint before the timer ends.",
    type: "timer",
    reward: 600,
  },
];

let currentMission = 0;
let missionTarget = missionMarkers[currentMission];
let wantedLevel = 0;
let dayTime = 0.15;
let radioChannel = 0;
const radioStations = ["Ch1", "Ch2", "Ch3", "Ch4"];
const bullets = [];
const notifications = [];
const radioFrequencies = [220, 277, 330, 392];
let audioContext;
let radioOscillator;
let radioGain;
let missionTimer = 0;
let missionCollectGoal = 0;
let missionCollected = 0;

const keys = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  brake: false,
  boost: false,
};

const gamepadState = {
  axes: [0, 0],
  buttons: {},
  exitHeld: false,
  exitPressed: false,
};

function setMission(index) {
  currentMission = index % missions.length;
  missionTarget = missionMarkers[currentMission];
  missionTimer = missions[currentMission].type === "timer" ? 40 : 0;
  if (missions[currentMission].type === "collect") {
    missionCollectGoal = 3;
    missionCollected = 0;
  }
  hud.mission.textContent = `Mission: ${missions[currentMission].name} — ${missions[currentMission].description}`;
  pushNotification(`New mission: ${missions[currentMission].name}`);
}

function completeMission() {
  const reward = missions[currentMission].reward ?? 0;
  player.cash += reward;
  pushNotification(`Mission complete! +$${reward}`);
  setMission(currentMission + 1);
}

setMission(0);

function updateRadio() {
  hud.radio.textContent = `Radio: ${radioStations[radioChannel]}`;
  if (radioOscillator) {
    radioOscillator.frequency.setTargetAtTime(radioFrequencies[radioChannel], audioContext.currentTime, 0.2);
  }
}

updateRadio();

function initRadioAudio() {
  if (audioContext) return;
  audioContext = new AudioContext();
  radioOscillator = audioContext.createOscillator();
  radioGain = audioContext.createGain();
  radioOscillator.type = "sawtooth";
  radioOscillator.frequency.value = radioFrequencies[radioChannel];
  radioGain.gain.value = 0.02;
  radioOscillator.connect(radioGain).connect(audioContext.destination);
  radioOscillator.start();
}

function pushNotification(message, duration = 3) {
  notifications.push({ message, duration, age: 0 });
  notification.textContent = message;
  notification.style.opacity = "1";
}

function updateNotifications(delta) {
  if (notifications.length === 0) {
    notification.style.opacity = "0";
    return;
  }
  const current = notifications[0];
  current.age += delta;
  if (current.age >= current.duration) {
    notifications.shift();
    if (notifications[0]) {
      notification.textContent = notifications[0].message;
      notification.style.opacity = "1";
    } else {
      notification.style.opacity = "0";
    }
  }
}

function updateMode() {
  hud.mode.textContent = `Mode: ${player.inCar ? "Driving" : "On Foot"}`;
}

updateMode();

function canEnterCar() {
  return avatar.position.distanceTo(car.position) < 16;
}

function toggleVehicleState() {
  if (player.inCar) {
    player.inCar = false;
    avatar.position.copy(car.position).add(new THREE.Vector3(0, 0, -20));
    avatar.rotation.y = player.heading;
    player.position = avatar.position;
    player.speed = 0;
  } else if (canEnterCar()) {
    player.inCar = true;
    player.position = car.position;
    player.heading = car.rotation.y;
  }
  updateMode();
}

window.addEventListener("keydown", (event) => {
  initRadioAudio();
  switch (event.key.toLowerCase()) {
    case "w":
    case "arrowup":
      keys.forward = true;
      break;
    case "s":
    case "arrowdown":
      keys.backward = true;
      break;
    case "a":
    case "arrowleft":
      keys.left = true;
      break;
    case "d":
    case "arrowright":
      keys.right = true;
      break;
    case " ":
      keys.brake = true;
      break;
    case "shift":
      keys.boost = true;
      break;
    case "r":
      radioChannel = (radioChannel + 1) % radioStations.length;
      updateRadio();
      break;
    case "t":
      toggleVehicleState();
      break;
    default:
      break;
  }
});

window.addEventListener("keyup", (event) => {
  switch (event.key.toLowerCase()) {
    case "w":
    case "arrowup":
      keys.forward = false;
      break;
    case "s":
    case "arrowdown":
      keys.backward = false;
      break;
    case "a":
    case "arrowleft":
      keys.left = false;
      break;
    case "d":
    case "arrowright":
      keys.right = false;
      break;
    case " ":
      keys.brake = false;
      break;
    case "shift":
      keys.boost = false;
      break;
    default:
      break;
  }
});

window.addEventListener("mousedown", (event) => {
  initRadioAudio();
  if (event.button !== 0) return;
  if (player.inCar || player.ammo <= 0) return;
  const now = performance.now();
  if (now - player.lastShot < 200) return;
  player.lastShot = now;
  player.ammo -= 1;
  const bullet = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0x7c2d12 })
  );
  bullet.position.copy(avatar.position).add(new THREE.Vector3(0, 6, 0));
  const direction = new THREE.Vector3(Math.sin(player.heading), 0, Math.cos(player.heading)).normalize();
  bullet.userData = {
    velocity: direction.multiplyScalar(160),
    life: 1.5,
  };
  bullets.push(bullet);
  scene.add(bullet);
  wantedLevel = Math.min(5, wantedLevel + 0.4);
});

function updateGamepad() {
  const pads = navigator.getGamepads();
  if (!pads) return;
  const pad = pads[0];
  if (!pad) return;
  gamepadState.axes = pad.axes.slice(0, 2);
  const exitPressed = pad.buttons[3]?.pressed;
  gamepadState.exitPressed = Boolean(exitPressed && !gamepadState.exitHeld);
  gamepadState.exitHeld = Boolean(exitPressed);
  gamepadState.buttons = {
    accelerate: pad.buttons[0]?.pressed,
    brake: pad.buttons[1]?.pressed,
  };
}

function updateDayNight(delta) {
  dayTime = (dayTime + delta * 0.01) % 1;
  const angle = dayTime * Math.PI * 2;
  sun.position.set(Math.cos(angle) * 400, Math.sin(angle) * 400 + 200, Math.sin(angle) * 200);
  sun.intensity = Math.max(0.2, Math.sin(angle) + 0.4);
  const skyColor = new THREE.Color().setHSL(0.6, 0.6, 0.15 + 0.4 * Math.max(0, Math.sin(angle)));
  renderer.setClearColor(skyColor);
  hud.time.textContent = dayTime > 0.25 && dayTime < 0.75 ? "Day" : "Night";
}

function updatePedestrians(delta) {
  pedestrians.forEach((ped) => {
    const target = ped.userData.target;
    const direction = target.clone().sub(ped.position);
    if (direction.length() < 4) {
      ped.userData.target = new THREE.Vector3(
        (Math.random() - 0.5) * blockSize * cityRadius * 1.6,
        4,
        (Math.random() - 0.5) * blockSize * cityRadius * 1.6
      );
      return;
    }
    direction.normalize();
    ped.position.addScaledVector(direction, ped.userData.speed * delta);
    if (player.inCar && player.speed > 30 && ped.position.distanceTo(player.position) < 12) {
      wantedLevel = Math.min(5, wantedLevel + 0.8);
      ped.position.set(
        (Math.random() - 0.5) * blockSize * cityRadius * 1.6,
        4,
        (Math.random() - 0.5) * blockSize * cityRadius * 1.6
      );
    }
  });
}

function updateTraffic(delta) {
  spawnTraffic(14);
  trafficCars.forEach((carUnit) => {
    const { axis, direction, speed } = carUnit.userData;
    if (axis === "x") {
      carUnit.position.x += direction * speed * delta;
    } else {
      carUnit.position.z += direction * speed * delta;
    }

    if (Math.random() < 0.01) {
      carUnit.userData.axis = axis === "x" ? "z" : "x";
    }

    if (carUnit.position.x > 1000 || carUnit.position.x < -1000 || carUnit.position.z > 1000 || carUnit.position.z < -1000) {
      carUnit.position.set(
        (Math.random() - 0.5) * blockSize * cityRadius * 1.2,
        0,
        (Math.random() - 0.5) * blockSize * cityRadius * 1.2
      );
    }

    const heading = axis === "x" ? Math.PI / 2 : 0;
    carUnit.rotation.y = heading * direction;

    if (player.inCar && carUnit.position.distanceTo(player.position) < 16 && player.speed > 20) {
      wantedLevel = Math.min(5, wantedLevel + 0.6);
    }
  });
}

function updatePolice(delta) {
  if (wantedLevel > 0) {
    spawnPolice(Math.min(4, wantedLevel + 1));
  }
  policeCars.forEach((unit) => {
    const direction = player.position.clone().sub(unit.mesh.position);
    const distance = direction.length();
    direction.normalize();
    const speed = 60 + wantedLevel * 12;
    unit.mesh.position.addScaledVector(direction, speed * delta);
    unit.mesh.position.y = 0;
    unit.mesh.rotation.y = Math.atan2(direction.x, direction.z);

    if (distance < 20) {
      wantedLevel = Math.min(5, wantedLevel + delta * 0.6);
      player.health = Math.max(0, player.health - delta * 6);
    }
  });
}

function updateMission(delta) {
  const distanceToTarget = player.position.distanceTo(missionTarget);
  const missionType = missions[currentMission].type;
  if (missionType === "checkpoint" && distanceToTarget < 18) {
    wantedLevel = Math.min(5, wantedLevel + 1);
    completeMission();
  }
  if (missionType === "speed" && distanceToTarget < 18 && player.speed > 25) {
    wantedLevel = Math.min(5, wantedLevel + 1);
    completeMission();
  }
  if (missionType === "escape" && distanceToTarget < 18 && wantedLevel < 1) {
    completeMission();
  }
  if (missionType === "timer") {
    missionTimer = Math.max(0, missionTimer - delta);
    if (distanceToTarget < 18) {
      completeMission();
    } else if (missionTimer <= 0) {
      pushNotification("Mission failed. Timer expired.");
      setMission(currentMission + 1);
    }
  }
  if (missionType === "collect" && missionCollected >= missionCollectGoal) {
    completeMission();
  }

  const safeDistance = player.position.distanceTo(safehouse.position);
  if (safeDistance < 18) {
    wantedLevel = Math.max(0, wantedLevel - delta * 1.5);
    player.health = Math.min(100, player.health + delta * 6);
  }

  if (wantedLevel <= 0.2) {
    wantedLevel = 0;
  }

  if (missionType === "speed" && player.speed < 15) {
    wantedLevel = Math.min(5, wantedLevel + delta * 0.3);
  }

  if (player.health <= 0) {
    player.health = 100;
    wantedLevel = 0;
    car.position.set(safehouse.position.x + 20, 0, safehouse.position.z + 20);
    avatar.position.copy(car.position).add(new THREE.Vector3(0, 0, -20));
    player.inCar = true;
    updateMode();
  }

  hud.wanted.textContent = `Wanted: ${wantedLevel.toFixed(1)}`;
  hud.health.textContent = `Health: ${Math.round(player.health)}`;
  hud.ammo.textContent = `Ammo: ${player.ammo}`;
  if (missionType === "timer") {
    hud.mission.textContent = `Mission: ${missions[currentMission].name} — ${missions[currentMission].description} (${missionTimer.toFixed(
      0
    )}s)`;
  } else if (missionType === "collect") {
    hud.mission.textContent = `Mission: ${missions[currentMission].name} — ${missions[currentMission].description} (${missionCollected}/${missionCollectGoal})`;
  }
}

function updateCar(delta) {
  if (!player.inCar) {
    return;
  }
  const inputForward = keys.forward || gamepadState.axes[1] < -0.2 || gamepadState.buttons.accelerate;
  const inputBackward = keys.backward || gamepadState.axes[1] > 0.2;
  const inputLeft = keys.left || gamepadState.axes[0] < -0.3;
  const inputRight = keys.right || gamepadState.axes[0] > 0.3;
  const inputBrake = keys.brake || gamepadState.buttons.brake;
  const boost = keys.boost;

  if (gamepadState.exitPressed) {
    toggleVehicleState();
  }

  const acceleration = boost ? 90 : 60;
  const maxSpeed = boost ? 120 : 85;
  const turnRate = 1.6;

  if (inputForward) {
    player.speed = Math.min(maxSpeed, player.speed + acceleration * delta);
  } else if (inputBackward) {
    player.speed = Math.max(-40, player.speed - acceleration * delta);
  } else {
    player.speed *= 0.98;
  }

  if (inputBrake) {
    player.speed *= 0.9;
  }

  if (inputLeft) {
    player.heading += turnRate * delta * (player.speed / maxSpeed);
  }
  if (inputRight) {
    player.heading -= turnRate * delta * (player.speed / maxSpeed);
  }

  const direction = new THREE.Vector3(Math.sin(player.heading), 0, Math.cos(player.heading));
  player.position.addScaledVector(direction, player.speed * delta);

  resolveBuildingCollisions(player.position, 12);

  player.position.x = THREE.MathUtils.clamp(player.position.x, -1000, 1000);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -1000, 1000);

  car.rotation.y = player.heading;

  hud.speed.textContent = `Speed: ${Math.abs(player.speed).toFixed(0)}`;
}

function resolveBuildingCollisions(position, radius) {
  buildings.forEach((building) => {
    const halfWidth = building.width / 2 + radius;
    const halfDepth = building.depth / 2 + radius;
    const offsetX = position.x - building.position.x;
    const offsetZ = position.z - building.position.z;
    if (Math.abs(offsetX) < halfWidth && Math.abs(offsetZ) < halfDepth) {
      const pushX = halfWidth - Math.abs(offsetX);
      const pushZ = halfDepth - Math.abs(offsetZ);
      if (pushX < pushZ) {
        position.x += Math.sign(offsetX) * pushX;
      } else {
        position.z += Math.sign(offsetZ) * pushZ;
      }
    }
  });
}

function updateOnFoot(delta) {
  if (player.inCar) {
    return;
  }
  if (gamepadState.exitPressed) {
    toggleVehicleState();
    return;
  }
  const move = new THREE.Vector3();
  const inputForward = keys.forward || gamepadState.axes[1] < -0.2 || gamepadState.buttons.accelerate;
  const inputBackward = keys.backward || gamepadState.axes[1] > 0.2;
  const inputLeft = keys.left || gamepadState.axes[0] < -0.3;
  const inputRight = keys.right || gamepadState.axes[0] > 0.3;

  if (inputForward) move.z -= 1;
  if (inputBackward) move.z += 1;
  if (inputLeft) move.x -= 1;
  if (inputRight) move.x += 1;

  const running = keys.boost || gamepadState.buttons.accelerate;
  const speed = running ? 60 : 40;
  let currentSpeed = 0;

  if (move.lengthSq() > 0) {
    move.normalize();
    player.heading = Math.atan2(move.x, move.z);
    avatar.rotation.y = player.heading;
    avatar.position.addScaledVector(move, speed * delta);
    currentSpeed = speed;
  }

  resolveBuildingCollisions(avatar.position, 6);
  avatar.position.x = THREE.MathUtils.clamp(avatar.position.x, -1000, 1000);
  avatar.position.z = THREE.MathUtils.clamp(avatar.position.z, -1000, 1000);
  hud.speed.textContent = `Speed: ${Math.abs(currentSpeed).toFixed(0)}`;
}

function updateBullets(delta) {
  for (let i = bullets.length - 1; i >= 0; i -= 1) {
    const bullet = bullets[i];
    bullet.position.addScaledVector(bullet.userData.velocity, delta);
    bullet.userData.life -= delta;
    if (bullet.userData.life <= 0) {
      scene.remove(bullet);
      bullets.splice(i, 1);
      continue;
    }
    pedestrians.forEach((ped) => {
      if (ped.position.distanceTo(bullet.position) < 6) {
        ped.position.set(
          (Math.random() - 0.5) * blockSize * cityRadius * 1.6,
          4,
          (Math.random() - 0.5) * blockSize * cityRadius * 1.6
        );
        wantedLevel = Math.min(5, wantedLevel + 1);
        bullet.userData.life = 0;
      }
    });
  }
}

function updatePickups(delta) {
  pickups.forEach((pickup) => {
    pickup.rotation.y += delta;
    if (pickup.position.distanceTo(player.position) < 12) {
      player.cash += 150;
      player.ammo = Math.min(40, player.ammo + 6);
      if (missions[currentMission].type === "collect") {
        missionCollected += 1;
        pushNotification(`Pickup secured (${missionCollected}/${missionCollectGoal}).`);
      }
      pickup.position.set(
        (Math.random() - 0.5) * blockSize * cityRadius * 1.7,
        4,
        (Math.random() - 0.5) * blockSize * cityRadius * 1.7
      );
    }
  });
  hud.cash.textContent = `Cash: $${player.cash}`;
}

function updateCamera() {
  const offset = player.inCar ? new THREE.Vector3(0, 40, -80) : new THREE.Vector3(0, 25, -45);
  offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), player.heading);
  camera.position.copy(player.position).add(offset);
  camera.lookAt(player.position.x, player.position.y + 6, player.position.z);
}

function updateMinimap() {
  const mapSize = 180;
  mapCtx.clearRect(0, 0, mapSize, mapSize);
  mapCtx.fillStyle = "rgba(5, 8, 16, 0.8)";
  mapCtx.fillRect(0, 0, mapSize, mapSize);

  const scale = mapSize / 2000;
  const center = mapSize / 2;

  mapCtx.strokeStyle = "rgba(120, 160, 200, 0.4)";
  mapCtx.lineWidth = 1;
  for (let i = -cityRadius; i <= cityRadius; i += 1) {
    const pos = center + i * blockSize * scale;
    mapCtx.beginPath();
    mapCtx.moveTo(pos, 0);
    mapCtx.lineTo(pos, mapSize);
    mapCtx.stroke();
    mapCtx.beginPath();
    mapCtx.moveTo(0, pos);
    mapCtx.lineTo(mapSize, pos);
    mapCtx.stroke();
  }

  mapCtx.fillStyle = "#2ed9a3";
  mapCtx.beginPath();
  mapCtx.arc(
    center + safehouse.position.x * scale,
    center + safehouse.position.z * scale,
    4,
    0,
    Math.PI * 2
  );
  mapCtx.fill();

  mapCtx.fillStyle = "#ffb703";
  mapCtx.beginPath();
  mapCtx.arc(
    center + missionTarget.x * scale,
    center + missionTarget.z * scale,
    4,
    0,
    Math.PI * 2
  );
  mapCtx.fill();

  mapCtx.fillStyle = "#e63946";
  mapCtx.beginPath();
  mapCtx.arc(center + player.position.x * scale, center + player.position.z * scale, 4, 0, Math.PI * 2);
  mapCtx.fill();

  mapCtx.fillStyle = "#1a73e8";
  policeCars.forEach((unit) => {
    mapCtx.beginPath();
    mapCtx.arc(
      center + unit.mesh.position.x * scale,
      center + unit.mesh.position.z * scale,
      3,
      0,
      Math.PI * 2
    );
    mapCtx.fill();
  });

  mapCtx.fillStyle = "#f97316";
  trafficCars.forEach((unit) => {
    mapCtx.beginPath();
    mapCtx.arc(
      center + unit.position.x * scale,
      center + unit.position.z * scale,
      2,
      0,
      Math.PI * 2
    );
    mapCtx.fill();
  });
}

function animate() {
  updateGamepad();
  const delta = clock.getDelta();

  player.position = player.inCar ? car.position : avatar.position;
  avatar.visible = !player.inCar;

  updateDayNight(delta);
  updatePedestrians(delta);
  updateTraffic(delta);
  updatePolice(delta);
  updateMission(delta);
  updateCar(delta);
  updateOnFoot(delta);
  updateBullets(delta);
  updatePickups(delta);
  updateNotifications(delta);
  updateCamera();
  updateMinimap();

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

loading.style.display = "none";
animate();
