// Card Stack Implementation
class CardStack {
    constructor(size) {
        this.data = [];
        this.maxSize = size;
    }
    isFull() {
        return this.data.length >= this.maxSize;
    }
    isEmpty() {
        return this.data.length === 0;
    }
    push(x) {
        if (!this.isFull()) this.data.push(x);
    }
    pop() {
        return this.isEmpty() ? null : this.data.pop();
    }
    peek() {
        return this.isEmpty() ? null : this.data[this.data.length - 1];
    }
    count() {
        return this.data.length;
    }
    getAt(index) {
        return this.data[index] || null;
    }
    contains(cardName) {
        return this.data.includes(cardName);
    }
    indexOf(cardName) {
        return this.data.indexOf(cardName);
    }
    removeAt(index) {
        if (index >= 0 && index < this.data.length) this.data.splice(index, 1);
    }
    remove(cardName) {
        const idx = this.indexOf(cardName);
        if (idx >= 0) this.removeAt(idx);
    }
    getLast() {
        return this.peek();
    }
}

// Card Queue Implementation
class CardQueue {
    constructor(size) {
        this.data = [];
        this.maxSize = size;
    }
    isFull() {
        return this.data.length >= this.maxSize;
    }
    isEmpty() {
        return this.data.length === 0;
    }
    enqueue(x) {
        if (!this.isFull()) this.data.push(x);
    }
    dequeue() {
        return this.isEmpty() ? null : this.data.shift();
    }
    peek() {
        return this.isEmpty() ? null : this.data[0];
    }
    count() {
        return this.data.length;
    }
    clear() {
        this.data = [];
    }
}

// Card Linked List Implementation
class CardNode {
    constructor(name) {
        this.cardName = name;
        this.next = null;
    }
}

class CardLinkedList {
    constructor() {
        this.head = null;
        this.count = 0;
    }
    isEmpty() {
        return this.head === null;
    }
    getCount() {
        return this.count;
    }
    insertAtHead(cardName) {
        const newNode = new CardNode(cardName);
        newNode.next = this.head;
        this.head = newNode;
        this.count++;
    }
    insertAtEnd(cardName) {
        const newNode = new CardNode(cardName);
        if (!this.head) {
            this.head = newNode;
            this.count++;
            return;
        }
        let temp = this.head;
        while (temp.next) temp = temp.next;
        temp.next = newNode;
        this.count++;
    }
    deleteFromStart() {
        if (!this.head) return null;
        const cardName = this.head.cardName;
        this.head = this.head.next;
        this.count--;
        return cardName;
    }
    deleteFromEnd() {
        if (!this.head) return null;
        if (!this.head.next) {
            const cardName = this.head.cardName;
            this.head = null;
            this.count--;
            return cardName;
        }
        let secondLast = this.head;
        while (secondLast.next.next) secondLast = secondLast.next;
        const value = secondLast.next.cardName;
        secondLast.next = null;
        this.count--;
        return value;
    }
    getAt(index) {
        if (index < 0 || index >= this.count) return null;
        let temp = this.head;
        for (let i = 0; i < index; i++) temp = temp.next;
        return temp.cardName;
    }
}

// Game State
let deck,
    stockPile,
    discardPile,
    tableauPiles,
    foundationPiles,
    tripsOnDisplay,
    selectedCard = null;
let moveCount = 0,
    gameTime = 0,
    timerInterval = null;

const suits = ["h", "d", "c", "s"];
const ranks = [
    "A",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "J",
    "Q",
    "K",
];
const suitSymbols = { h: "♥", d: "♦", c: "♣", s: "♠" };

function initGame() {
    deck = new CardLinkedList();
    stockPile = new CardQueue(52);
    discardPile = new CardStack(52);
    tableauPiles = Array(7)
        .fill(null)
        .map(() => new CardStack(20));
    foundationPiles = Array(4)
        .fill(null)
        .map(() => new CardStack(13));
    tripsOnDisplay = new CardStack(3);
    selectedCard = null;
    moveCount = 0;
    gameTime = 0;
    document.getElementById("moves-count").textContent = "0";

    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        gameTime++;
        const mins = Math.floor(gameTime / 60);
        const secs = gameTime % 60;
        document.getElementById("timer").textContent = `${mins}:${secs
            .toString()
            .padStart(2, "0")}`;
    }, 1000);

    createAndShuffleDeck();
    dealTableau();
    renderGame();
}

function createAndShuffleDeck() {
    let deckArray = [];
    suits.forEach((suit) => {
        ranks.forEach((rank) => {
            deckArray.push(suit + rank);
        });
    });

    for (let i = deckArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deckArray[i], deckArray[j]] = [deckArray[j], deckArray[i]];
    }

    deckArray.forEach((card) => deck.insertAtEnd(card));
}
let faceUpCounts = Array(7).fill(1);

function dealTableau() {
    for (let i = 0; i < 7; i++) {
        for (let j = i; j < 7; j++) {
            const card = deck.deleteFromEnd();
            tableauPiles[j].push(card);
        }
    }

    faceUpCounts = Array(7).fill(1);

    while (!deck.isEmpty()) {
        const card = deck.deleteFromStart();
        stockPile.enqueue(card);
    }
}


function parseCard(cardName) {
    const suit = cardName[0];
    const rank = cardName.substring(1);
    let value;
    switch (rank) {
        case "A":
            value = 1;
            break;
        case "J":
            value = 11;
            break;
        case "Q":
            value = 12;
            break;
        case "K":
            value = 13;
            break;
        default:
            value = parseInt(rank);
    }
    return { suit, rank, value, name: cardName };
}

function createCardElement(cardName, faceUp = true) {
    const card = parseCard(cardName);
    const div = document.createElement("div");
    div.className = "card";
    div.dataset.cardName = cardName;

    if (faceUp) {
        const color = card.suit === "h" || card.suit === "d" ? "red" : "black";
        div.className += " card-front";
        div.innerHTML = `
            <div class="card-content ${color}">
                <div style="text-align: left; font-size: 20px; font-weight: bold;">${card.rank}${suitSymbols[card.suit]}</div>
                <div style="text-align: center; font-size: 48px; flex-grow: 1; display: flex; align-items: center; justify-content: center;">${suitSymbols[card.suit]}</div>
                <div style="text-align: right; font-size: 20px; font-weight: bold; transform: rotate(180deg);">${card.rank}${suitSymbols[card.suit]}</div>
            </div>
        `;
    } else {
        div.className += " card-back";
    }

    div.onclick = (e) => {
        e.stopPropagation();
        handleCardClick(cardName);
    };

    div.ondblclick = (e) => {
        e.stopPropagation();
        handleDoubleClick(cardName);
    };

    return div;
}
let undoStack = [];

function safeClone(obj) {
    // structuredClone if available, fallback to JSON
    try { return structuredClone(obj); }
    catch (e) { return JSON.parse(JSON.stringify(obj)); }
}

function snapshotGameState() {
    return {
        tableauState: tableauPiles.map(p => p.data.slice()),
        foundationState: foundationPiles.map(p => p.data.slice()),
        trips: tripsOnDisplay.data.slice(),
        stock: stockPile.data.slice(),
        discard: discardPile.data.slice(),
        faceUpCounts: faceUpCounts.slice(),
        moveCount,
        gameTime,
        selectedCard: safeClone(selectedCard)
    };
}

function restoreGameState(s) {
    tableauPiles.forEach((p,i) => p.data = s.tableauState[i].slice());
    foundationPiles.forEach((p,i) => p.data = s.foundationState[i].slice());
    tripsOnDisplay.data = s.trips.slice();
    stockPile.data = s.stock.slice();
    discardPile.data = s.discard.slice();
    faceUpCounts = s.faceUpCounts.slice();
    moveCount = s.moveCount;
    gameTime = s.gameTime;
    selectedCard = s.selectedCard ? safeClone(s.selectedCard) : null;
    document.getElementById("moves-count").textContent = moveCount;
}
function findFoundationIndexFor(card) {
    for (let f = 0; f < 4; f++) {
        if (foundationPiles[f].isEmpty()) {
            if (card.value === 1) return f; // Ace to empty foundation
        } else {
            const top = parseCard(foundationPiles[f].peek());
            if (top.suit === card.suit && card.value === top.value + 1) return f;
        }
    }
    return -1;
}

function handleDoubleClick(cardName) {
    // push snapshot for undo
    undoStack.push(snapshotGameState());

    const card = parseCard(cardName);

    // try waste
    if (!tripsOnDisplay.isEmpty() && tripsOnDisplay.peek() === cardName) {
        const idx = findFoundationIndexFor(card);
        if (idx >= 0) {
            foundationPiles[idx].push(cardName);
            tripsOnDisplay.pop();
            moveCount++;
            document.getElementById("moves-count").textContent = moveCount;
            selectedCard = null;
            renderGame();
            return;
        }
    }

    // try tableau tops
    for (let i = 0; i < 7; i++) {
        const pile = tableauPiles[i];
        if (!pile.isEmpty() && pile.peek() === cardName) {
            const idx = findFoundationIndexFor(card);
            if (idx >= 0) {
                pile.pop();
                faceUpCounts[i] = Math.max(0, faceUpCounts[i] - 1);
                if (pile.count() > 0 && faceUpCounts[i] === 0) faceUpCounts[i] = 1;
                foundationPiles[idx].push(cardName);
                moveCount++;
                document.getElementById("moves-count").textContent = moveCount;
                selectedCard = null;
                renderGame();
                return;
            }
        }
    }

    // if no auto move possible, just select the card normally
    handleCardClick(cardName);
}

function renderGame() {
    document.getElementById("waste-pile").innerHTML = "";
    for (let i = 0; i < 7; i++) {
        document.getElementById(`tableau-${i}`).innerHTML = "";
    }
    for (let i = 0; i < 4; i++) {
        const container = document.getElementById(`foundation-${i}`);
        container.innerHTML = `<div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.2); font-size: 48px;">${["♥", "♦", "♣", "♠"][i]}</div>`;
    }

    const wasteContainer = document.getElementById("waste-pile");
    for (let i = 0; i < tripsOnDisplay.count(); i++) {
        const cardName = tripsOnDisplay.getAt(i);
        const cardEl = createCardElement(cardName, true);
        cardEl.style.position = "absolute";
        cardEl.style.left = `${i * 35}px`;
        cardEl.style.top = `${i * -3}px`;
        cardEl.style.zIndex = i;
        wasteContainer.appendChild(cardEl);
    }

    for (let i = 0; i < 7; i++) {
        const pile = tableauPiles[i];
        const container = document.getElementById(`tableau-${i}`);
        for (let j = 0; j < pile.count(); j++) {
            const cardName = pile.getAt(j);
            const isFaceUp = j >= pile.count() - faceUpCounts[i];
            const cardEl = createCardElement(cardName, isFaceUp);
            cardEl.style.position = "absolute";
            cardEl.style.top = `${j * 20}px`;
            cardEl.style.zIndex = j;
            cardEl.dataset.tableauIndex = i;
            cardEl.dataset.cardIndex = j;
            container.appendChild(cardEl);
        }
    }

    for (let i = 0; i < 4; i++) {
        const pile = foundationPiles[i];
        const container = document.getElementById(`foundation-${i}`);
        if (!pile.isEmpty()) {
            const cardName = pile.peek();
            const cardEl = createCardElement(cardName, true);
            cardEl.dataset.foundationIndex = i;
            cardEl.style.position = "relative";
            cardEl.style.zIndex = "10";
            container.appendChild(cardEl);
        }
    }

    if (selectedCard) {
        const allCards = document.querySelectorAll(
            `[data-card-name="${selectedCard.name}"]`
        );
        allCards.forEach((el) => el.classList.add("selected"));
    }

    highlightLegalTargets();
    checkWin();
}

function dealDeck() {
    undoStack.push(snapshotGameState());

    while (!tripsOnDisplay.isEmpty()) {
        const card = tripsOnDisplay.pop();
        discardPile.push(card);
    }

    const cardsToDraw = Math.min(1, stockPile.count());

    if (cardsToDraw > 0) {
        for (let i = 0; i < cardsToDraw; i++) {
            const card = stockPile.dequeue();
            tripsOnDisplay.push(card);
        }
    } else {
        while (!discardPile.isEmpty()) {
            const card = discardPile.pop();
            stockPile.enqueue(card);
        }
    }

    selectedCard = null;
    renderGame();
}

function handleCardClick(cardName) {
    const card = parseCard(cardName);

    if (!tripsOnDisplay.isEmpty() && tripsOnDisplay.peek() === cardName) {
        if (selectedCard && selectedCard.name === cardName) {
            selectedCard = null;
        } else {
            selectedCard = { ...card, location: "waste" };
        }
        renderGame();
        return;
    }

    for (let i = 0; i < 7; i++) {
        const pile = tableauPiles[i];
        const idx = pile.indexOf(cardName);
        if (idx >= 0) {
            const isLastOrBelow = idx === pile.count() - 1 || idx < pile.count() - 1;
            if (isLastOrBelow && idx === pile.count() - 1) {
                if (selectedCard) {
                    if (canStack(selectedCard, card, "tableau")) {
                        moveCard(i);
                        moveCount++;
                        document.getElementById("moves-count").textContent = moveCount;
                    } else {
                        selectedCard = {
                            ...card,
                            location: "tableau",
                            tableauIndex: i,
                            cardIndex: idx,
                        };
                    }
                } else {
                    selectedCard = {
                        ...card,
                        location: "tableau",
                        tableauIndex: i,
                        cardIndex: idx,
                    };
                }
            } else if (idx < pile.count() - 1) {
                if (selectedCard && canStack(selectedCard, card, "tableau")) {
                    moveCard(i);
                    moveCount++;
                    document.getElementById("moves-count").textContent = moveCount;
                } else {
                    selectedCard = { ...card, location: "tableau", tableauIndex: i, cardIndex: idx };
                }
            }

            renderGame();
            return;
        }
    }

    for (let i = 0; i < 4; i++) {
        if (
            !foundationPiles[i].isEmpty() &&
            foundationPiles[i].peek() === cardName
        ) {
            if (selectedCard && canStack(selectedCard, card, "foundation")) {
                moveToFoundation(i);
                moveCount++;
                document.getElementById("moves-count").textContent = moveCount;
            }
            renderGame();
            return;
        }
    }
}

function handleTableauClick(index) {
    if (!selectedCard) return;

    const pile = tableauPiles[index];
    if (pile.isEmpty()) {
        if (selectedCard.value === 13) {
            moveCard(index);
            moveCount++;
            document.getElementById("moves-count").textContent = moveCount;
        }
    }
    renderGame();
}

function handleFoundationClick(index) {
    if (!selectedCard) return;

    const pile = foundationPiles[index];
    if (pile.isEmpty()) {
        if (selectedCard.value === 1) {
            moveToFoundation(index);
            moveCount++;
            document.getElementById("moves-count").textContent = moveCount;
        }
    } else {
        const topCard = parseCard(pile.peek());
        if (canStack(selectedCard, topCard, "foundation")) {
            moveToFoundation(index);
            moveCount++;
            document.getElementById("moves-count").textContent = moveCount;
        }
    }
    renderGame();
}

function canStack(source, target, targetType) {
    if (targetType === "foundation") {
        return source.suit === target.suit && source.value === target.value + 1;
    } else {
        if (source.value !== target.value - 1) return false;
        const sourceRed = source.suit === "h" || source.suit === "d";
        const targetRed = target.suit === "h" || target.suit === "d";
        return sourceRed !== targetRed;
    }
}
function ensureFlipAfterRemoval(tableauIndex) {
    const pile = tableauPiles[tableauIndex];
    if (pile.count() > 0 && faceUpCounts[tableauIndex] === 0) {
        faceUpCounts[tableauIndex] = 1;
    }
}

/* ---------- moveCard (now pushes snapshot) ---------- */
function moveCard(tableauIndex) {
    if (!selectedCard) return;

    // snapshot for undo
    undoStack.push(snapshotGameState());

    let cardsToMove = [];

    if (selectedCard.location === "waste") {
        cardsToMove.push(selectedCard.name);
        tripsOnDisplay.pop();
    } else if (selectedCard.location === "tableau") {
        const sourcePile = tableauPiles[selectedCard.tableauIndex];
        const startIdx = selectedCard.cardIndex;
        for (let i = startIdx; i < sourcePile.count(); i++) {
            cardsToMove.push(sourcePile.getAt(i));
        }

        faceUpCounts[selectedCard.tableauIndex] -= cardsToMove.length;
        if (sourcePile.count() - cardsToMove.length > 0 && faceUpCounts[selectedCard.tableauIndex] === 0) {
            faceUpCounts[selectedCard.tableauIndex] = 1;
        }

        for (let i = cardsToMove.length - 1; i >= 0; i--) {
            sourcePile.remove(cardsToMove[i]);
        }

        ensureFlipAfterRemoval(selectedCard.tableauIndex);
    }

    const targetPile = tableauPiles[tableauIndex];
    cardsToMove.forEach((card) => targetPile.push(card));
    faceUpCounts[tableauIndex] += cardsToMove.length;

    selectedCard = null;
}

function moveToFoundation(foundationIndex) {
    if (!selectedCard) return;

    // snapshot for undo
    undoStack.push(snapshotGameState());

    if (selectedCard.location === "waste") {
        foundationPiles[foundationIndex].push(selectedCard.name);
        tripsOnDisplay.pop();
    } else if (selectedCard.location === "tableau") {
        const sourcePile = tableauPiles[selectedCard.tableauIndex];
        if (selectedCard.cardIndex === sourcePile.count() - 1) {
            foundationPiles[foundationIndex].push(selectedCard.name);
            sourcePile.pop();

            faceUpCounts[selectedCard.tableauIndex]--;
            if (sourcePile.count() > 0 && faceUpCounts[selectedCard.tableauIndex] === 0) {
                faceUpCounts[selectedCard.tableauIndex] = 1;
            }
            ensureFlipAfterRemoval(selectedCard.tableauIndex);
        } else {
            // not top card, can't move
            return;
        }
    }

    selectedCard = null;
}
function autoCompleteStep() {
    // snapshot each step for undo (optional: comment out for single undo)
    // undoStack.push(snapshotGameState());

    let moved = false;

    // try waste
    if (!tripsOnDisplay.isEmpty()) {
        const name = tripsOnDisplay.peek();
        const card = parseCard(name);
        const idx = findFoundationIndexFor(card);
        if (idx >= 0) {
            foundationPiles[idx].push(name);
            tripsOnDisplay.pop();
            moved = true;
        }
    }

    // try tableau tops
    for (let i = 0; i < 7 && !moved; i++) {
        const pile = tableauPiles[i];
        if (!pile.isEmpty()) {
            const name = pile.peek();
            const card = parseCard(name);
            const idx = findFoundationIndexFor(card);
            if (idx >= 0) {
                pile.pop();
                faceUpCounts[i] = Math.max(0, faceUpCounts[i] - 1);
                if (pile.count() > 0 && faceUpCounts[i] === 0) faceUpCounts[i] = 1;
                foundationPiles[idx].push(name);
                moved = true;
                break;
            }
        }
    }

    if (moved) {
        moveCount++;
        document.getElementById("moves-count").textContent = moveCount;
    }
    return moved;
}

function autoCompleteAll() {
    // snapshot before bulk auto-complete
    undoStack.push(snapshotGameState());
    while (autoCompleteStep()) {}
    renderGame();
}

/* ---------- undo ---------- */
function undoMove() {
    const s = undoStack.pop();
    if (!s) { alert('Nothing to undo'); return; }
    restoreGameState(s);
    renderGame();
}

/* ---------- highlights & win check ---------- */
function highlightLegalTargets() {
    document.querySelectorAll(".tableau, .foundation").forEach(el => el.classList.remove("highlight"));

    if (!selectedCard) return;

    // foundations
    for (let f = 0; f < 4; f++) {
        const container = document.getElementById(`foundation-${f}`);
        let top = null;
        if (!foundationPiles[f].isEmpty()) top = parseCard(foundationPiles[f].peek());
        if (canStack(selectedCard, top || { value: 0, suit: selectedCard.suit }, "foundation")) {
            container.classList.add("highlight");
        }
    }

    // tableaus
    for (let t = 0; t < 7; t++) {
        const container = document.getElementById(`tableau-${t}`);
        const pile = tableauPiles[t];
        if (pile.isEmpty()) {
            if (selectedCard.value === 13) container.classList.add("highlight"); // king to empty
        } else {
            const top = parseCard(pile.peek());
            if (canStack(selectedCard, top, "tableau")) container.classList.add("highlight");
        }
    }
}

function checkWin() {
    const allDone = foundationPiles.every(p => p.count() === 13);
    if (allDone) {
        if (timerInterval) clearInterval(timerInterval);
        setTimeout(()=> alert("You win! 🎉"), 200);
    }
}

function resetGame() {
    if (timerInterval) clearInterval(timerInterval);
    initGame();
}

// Initialize game on load
initGame();