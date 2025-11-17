const pets = {
  puppy: {
    name: "Щенок Пончик",
    moodEl: document.getElementById("puppy-mood"),
    hungerEl: document.getElementById("puppy-hunger"),
    energyEl: document.getElementById("puppy-energy"),
    cleanEl: document.getElementById("puppy-clean"),
    bars: {
      hunger: document.getElementById("puppy-hunger-bar"),
      energy: document.getElementById("puppy-energy-bar"),
      clean: document.getElementById("puppy-clean-bar"),
    },
    stats: { hunger: 100, energy: 100, clean: 100 },
    loveMultiplier: 1,
  },
  kitten: {
    name: "Котёнок Луна",
    moodEl: document.getElementById("kitten-mood"),
    hungerEl: document.getElementById("kitten-hunger"),
    energyEl: document.getElementById("kitten-energy"),
    cleanEl: document.getElementById("kitten-clean"),
    bars: {
      hunger: document.getElementById("kitten-hunger-bar"),
      energy: document.getElementById("kitten-energy-bar"),
      clean: document.getElementById("kitten-clean-bar"),
    },
    stats: { hunger: 100, energy: 100, clean: 100 },
    loveMultiplier: 1,
  },
};

const loveScoreEl = document.getElementById("love-score");
const dayCounterEl = document.getElementById("day-counter");
const eventLog = document.getElementById("event-log");
let loveScore = 0;
let day = 1;

function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

function updateUI(petKey) {
  const pet = pets[petKey];
  pet.hungerEl.textContent = pet.stats.hunger;
  pet.energyEl.textContent = pet.stats.energy;
  pet.cleanEl.textContent = pet.stats.clean;
  pet.bars.hunger.value = pet.stats.hunger;
  pet.bars.energy.value = pet.stats.energy;
  pet.bars.clean.value = pet.stats.clean;
  pet.moodEl.textContent = describeMood(pet.stats);
}

function describeMood(stats) {
  const avg = (stats.hunger + stats.energy + stats.clean) / 3;
  if (avg > 85) return "Полон обожания!";
  if (avg > 65) return "Чувствует себя прекрасно";
  if (avg > 45) return "Немного скучает";
  if (avg > 25) return "Нуждается в заботе";
  return "Срочно нужна любовь!";
}

function addEvent(text) {
  const li = document.createElement("li");
  const timestamp = new Date().toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
  li.textContent = `[${timestamp}] ${text}`;
  eventLog.prepend(li);
  const limit = 12;
  while (eventLog.children.length > limit) {
    eventLog.removeChild(eventLog.lastChild);
  }
}

function changeStat(petKey, stat, amount) {
  const pet = pets[petKey];
  pet.stats[stat] = clamp(pet.stats[stat] + amount);
  updateUI(petKey);
}

function performAction(petKey, action) {
  switch (action) {
    case "feed":
      changeStat(petKey, "hunger", 18);
      changeStat(petKey, "energy", 4);
      addEvent(`${pets[petKey].name} хрустит вкусняшками.`);
      break;
    case "play":
      changeStat(petKey, "energy", -8);
      changeStat(petKey, "hunger", -4);
      changeStat(petKey, "clean", -6);
      gainLove(6);
      addEvent(`${pets[petKey].name} весело играет с тобой!`);
      break;
    case "wash":
      changeStat(petKey, "clean", 20);
      addEvent(`${pets[petKey].name} сияет от чистоты.`);
      break;
    case "rest":
      changeStat(petKey, "energy", 22);
      changeStat(petKey, "hunger", -6);
      addEvent(`${pets[petKey].name} сладко дремлет.`);
      break;
    default:
      break;
  }
}

function gainLove(amount) {
  loveScore += amount;
  loveScoreEl.textContent = loveScore;
}

function tapPet(petKey) {
  const petCard = document.querySelector(`.pet-card[data-pet="${petKey}"]`);
  petCard.classList.add("tapped");
  setTimeout(() => petCard.classList.remove("tapped"), 180);
  const bonus = Math.max(1, Math.floor((100 - pets[petKey].stats.hunger) / 20));
  gainLove(1 + bonus);
  addEvent(`${pets[petKey].name} мурчит от твоего прикосновения.`);
}

function decayStats() {
  Object.keys(pets).forEach((petKey) => {
    const pet = pets[petKey];
    const hungerLoss = Math.random() * 4 + 2;
    const energyLoss = Math.random() * 3 + 2;
    const cleanLoss = Math.random() * 2 + 1;
    changeStat(petKey, "hunger", -hungerLoss);
    changeStat(petKey, "energy", -energyLoss);
    changeStat(petKey, "clean", -cleanLoss);

    const avg = (pet.stats.hunger + pet.stats.energy + pet.stats.clean) / 3;
    if (avg < 30 && Math.random() > 0.7) {
      addEvent(`${pet.name} выглядит грустно. Подари немного ласки!`);
    }
  });
}

function advanceDay() {
  day += 1;
  dayCounterEl.textContent = day;
  addEvent(`Наступает новый день №${day}.`);

  if (day % 3 === 0) {
    const reward = 25;
    gainLove(reward);
    addEvent(`День дружбы! Получено +${reward} любви за заботу.`);
  }
}

function randomEvents() {
  const keys = Object.keys(pets);
  const luckyPet = keys[Math.floor(Math.random() * keys.length)];
  const eventType = Math.random();

  if (eventType < 0.4) {
    changeStat(luckyPet, "energy", 12);
    addEvent(`${pets[luckyPet].name} нашёл уютное местечко и восстановил силы.`);
  } else if (eventType < 0.75) {
    changeStat(luckyPet, "hunger", -10);
    addEvent(`${pets[luckyPet].name} делится лакомством с тобой!`);
  } else {
    changeStat(luckyPet, "clean", 15);
    gainLove(5);
    addEvent(`${pets[luckyPet].name} показывает новый трюк. Получено +5 любви!`);
  }
}

function startGame() {
  Object.keys(pets).forEach(updateUI);
  setInterval(decayStats, 6000);
  setInterval(advanceDay, 30000);
  setInterval(randomEvents, 12000);
}

function setupInteractions() {
  document.querySelectorAll(".pet-card").forEach((card) => {
    const petKey = card.dataset.pet;
    card.addEventListener("click", (event) => {
      // avoid double-processing when clicking on buttons
      if (event.target.closest("button")) return;
      tapPet(petKey);
    });

    card.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        performAction(petKey, button.dataset.action);
      });
    });
  });
}

setupInteractions();
startGame();
