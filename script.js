document.addEventListener('DOMContentLoaded', () => {

    // --- ХРАНЕНИЕ ИЗУЧЕННЫХ КАРТОЧЕК ---
    let learned = JSON.parse(localStorage.getItem('learned')) || [];

    // --- ДАННЫЕ: 50 карточек ---
    const softwareData = [
        // --- SYSTEM SOFTWARE (20) ---
        { name: 'Windows 11', type: 'System Software' },
        { name: 'Windows 10', type: 'System Software' },
        { name: 'Linux Ubuntu', type: 'System Software' },
        { name: 'Linux Mint', type: 'System Software' },
        { name: 'macOS Ventura', type: 'System Software' },
        { name: 'Android OS', type: 'System Software' },
        { name: 'iOS', type: 'System Software' },
        { name: 'BIOS', type: 'System Software' },
        { name: 'UEFI Firmware', type: 'System Software' },
        { name: 'NVIDIA Driver', type: 'System Software' },
        { name: 'AMD Radeon Driver', type: 'System Software' },
        { name: 'Intel HD Graphics Driver', type: 'System Software' },
        { name: 'DirectX', type: 'System Software' },
        { name: 'OpenGL', type: 'System Software' },
        { name: 'File Explorer (Windows)', type: 'System Software' },
        { name: 'Task Manager', type: 'System Software' },
        { name: 'Systemd', type: 'System Software' },
        { name: 'Kernel Windows NT', type: 'System Software' },
        { name: 'Linux Kernel', type: 'System Software' },
        { name: 'Disk Utility (macOS)', type: 'System Software' },

        // --- APPLICATION SOFTWARE (30) ---
        { name: 'Microsoft Word', type: 'Application Software' },
        { name: 'Microsoft Excel', type: 'Application Software' },
        { name: 'Microsoft PowerPoint', type: 'Application Software' },
        { name: 'Google Chrome', type: 'Application Software' },
        { name: 'Mozilla Firefox', type: 'Application Software' },
        { name: 'Opera', type: 'Application Software' },
        { name: 'Safari', type: 'Application Software' },
        { name: 'Visual Studio Code', type: 'Application Software' },
        { name: 'PyCharm', type: 'Application Software' },
        { name: 'IntelliJ IDEA', type: 'Application Software' },
        { name: 'Photoshop', type: 'Application Software' },
        { name: 'GIMP', type: 'Application Software' },
        { name: 'Blender', type: 'Application Software' },
        { name: 'Adobe Illustrator', type: 'Application Software' },
        { name: 'Adobe Premiere Pro', type: 'Application Software' },
        { name: 'VLC Media Player', type: 'Application Software' },
        { name: 'Spotify', type: 'Application Software' },
        { name: 'Discord', type: 'Application Software' },
        { name: 'Telegram Desktop', type: 'Application Software' },
        { name: 'Zoom', type: 'Application Software' },
        { name: 'Steam', type: 'Application Software' },
        { name: 'Minecraft', type: 'Application Software' },
        { name: 'Fortnite', type: 'Application Software' },
        { name: 'Notepad++', type: 'Application Software' },
        { name: 'Google Docs', type: 'Application Software' },
        { name: 'Dropbox', type: 'Application Software' },
        { name: 'WinRAR', type: 'Application Software' },
        { name: '7-Zip', type: 'Application Software' },
        { name: 'Audacity', type: 'Application Software' },
        { name: 'Figma', type: 'Application Software' }
    ];

    // --- DOM элементы ---
    const learnContainer = document.getElementById('card-container');
    const startTestBtn = document.getElementById('start-test-btn');
    const shuffleBtn = document.getElementById('shuffle-btn');
    const resetLearnedBtn = document.getElementById('reset-learned-btn');

    const testArea = document.getElementById('test-area');
    const sourceCardsContainer = document.getElementById('source-cards');
    const dropZones = document.querySelectorAll('.drop-zone');
    const checkBtn = document.getElementById('check-btn');
    const resultsContainer = document.getElementById('results');
    const backBtn = document.getElementById('back-btn');

    // --- КАРТОЧКИ ДЛЯ ОБУЧЕНИЯ ---
    function createLearningCards() {
        learnContainer.innerHTML = '';

        // показываем только НЕизученные
        const activeCards = softwareData.filter(item => !learned.includes(item.name));
        const shuffled = activeCards.sort(() => Math.random() - 0.5);

        shuffled.forEach(item => {
            const card = document.createElement('div');
            card.classList.add('card');

            card.innerHTML = `
                <div class="card-face card-front">${item.name}</div>
                <div class="card-face card-back">
                    <h3>${item.type}</h3>
                    <button class="learned-btn">✔ Done</button>
                </div>
            `;

            card.addEventListener('click', () => card.classList.toggle('is-flipped'));

            card.querySelector('.learned-btn').addEventListener('click', (event) => {
                event.stopPropagation();
                learned.push(item.name);
                localStorage.setItem('learned', JSON.stringify(learned));
                card.remove();
            });

            learnContainer.appendChild(card);
        });
    }

    // --- ПЕРЕМЕШАТЬ КАРТОЧКИ ---
    function shuffleCards() {
        createLearningCards();
    }

    // --- ВОЗВРАТ ВСЕХ КАРТОЧЕК ---
    function resetLearnedCards() {
        learned = [];
        localStorage.removeItem('learned');
        createLearningCards();
    }

    // --- ЗАПУСК ТЕСТА ---
    function initializeTest() {
        learnContainer.classList.add('hidden');
        shuffleBtn.classList.add('hidden');
        resetLearnedBtn.classList.add('hidden');
        startTestBtn.classList.add('hidden');

        testArea.classList.remove('hidden');

        sourceCardsContainer.innerHTML = '';
        resultsContainer.innerHTML = '';
        checkBtn.classList.add('hidden');
        backBtn.classList.add('hidden');

        dropZones.forEach(zone => {
            zone.innerHTML = `<h3>${zone.dataset.type}</h3>`;
        });

        // В тесте участвуют ВСЕ карточки (включая изученные), выбираем случайные 20
        const shuffledData = [...softwareData]
            .sort(() => Math.random() - 0.5)
            .slice(0, 20);

        shuffledData.forEach((item, index) => {
            const card = document.createElement('div');
            card.id = `card-${index}`;
            card.classList.add('card');
            card.draggable = true;
            card.textContent = item.name;
            card.dataset.type = item.type;
            sourceCardsContainer.appendChild(card);
        });

        addDragAndDropListeners();
    }

    // --- DRAG & DROP ---
    function addDragAndDropListeners() {
        const draggableCards = document.querySelectorAll('#source-cards .card');

        draggableCards.forEach(card => {
            card.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', e.target.id);
                setTimeout(() => card.classList.add('hidden'), 0);
            });
            card.addEventListener('dragend', () => {
                card.classList.remove('hidden');
            });
        });

        dropZones.forEach(zone => {
            zone.addEventListener('dragover', e => {
                e.preventDefault();
                zone.classList.add('drag-over');
            });
            zone.addEventListener('dragleave', () => {
                zone.classList.remove('drag-over');
            });
            zone.addEventListener('drop', e => {
                e.preventDefault();
                zone.classList.remove('drag-over');
                const id = e.dataTransfer.getData('text/plain');
                const draggable = document.getElementById(id);
                if (draggable) zone.appendChild(draggable);
                checkTestCompletion();
            });
        });
    }

    // --- КНОПКА "Check" ---
    function checkTestCompletion() {
        if (sourceCardsContainer.children.length === 0) {
            checkBtn.classList.remove('hidden');
        }
    }

    // --- ПОДСЧЁТ РЕЗУЛЬТАТОВ ---
    function calculateResults() {
        let correctAnswers = 0;
        let incorrectAnswers = 0;

        dropZones.forEach(zone => {
            const zoneType = zone.dataset.type;
            const cardsInZone = zone.querySelectorAll('.card');

            cardsInZone.forEach(card => {
                card.draggable = false;
                card.style.cursor = 'default';
                if (card.dataset.type === zoneType) {
                    correctAnswers++;
                    card.classList.add('correct');
                } else {
                    incorrectAnswers++;
                    card.classList.add('incorrect');
                }
            });
        });

        resultsContainer.textContent = `Правильно: ${correctAnswers}, Ошибочно: ${incorrectAnswers}`;
        checkBtn.classList.add('hidden');

        // показать кнопку возврата
        backBtn.classList.remove('hidden');
    }

    // --- ВОЗВРАТ К ОБУЧЕНИЮ ---
    function backToLearning() {
        testArea.classList.add('hidden');

        learnContainer.classList.remove('hidden');
        shuffleBtn.classList.remove('hidden');
        resetLearnedBtn.classList.remove('hidden');
        startTestBtn.classList.remove('hidden');

        sourceCardsContainer.innerHTML = '';
        resultsContainer.innerHTML = '';
        checkBtn.classList.add('hidden');
        backBtn.classList.add('hidden');

        dropZones.forEach(zone => {
            zone.innerHTML = `<h3>${zone.dataset.type}</h3>`;
        });

        createLearningCards();
    }

    // --- ИНИЦИАЛИЗАЦИЯ ---
    createLearningCards();
    shuffleBtn.addEventListener('click', shuffleCards);
    resetLearnedBtn.addEventListener('click', resetLearnedCards);
    startTestBtn.addEventListener('click', initializeTest);
    checkBtn.addEventListener('click', calculateResults);
    backBtn.addEventListener('click', backToLearning);
});
