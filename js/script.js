
(() => {
    "use strict";

    const root = document.documentElement;

    const habitForm = document.querySelector("#habit-form");
    const habitInput = document.querySelector("#habit-input");
    const habitList = document.querySelector("#habit-list");
    const formFeedback = document.querySelector("#form-feedback");

    const themeButton = document.querySelector("#theme-toggle");

    const currentDate = document.querySelector("#current-date");
    const progressValue = document.querySelector("#progress-value");
    const progressFill = document.querySelector("#progress-fill");
    const progressTrack = document.querySelector("#progress-track");

    const completedCount = document.querySelector("#completed-count");
    const totalCount = document.querySelector("#total-count");
    const habitCounter = document.querySelector("#habit-counter");

    const themeColor = document.querySelector('meta[name="theme-color"]');

    let habits = [];
    let nextId = 1;

    function showCurrentDate() {
        const today = new Date();

        currentDate.textContent = new Intl.DateTimeFormat("pt-BR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(today);
    }

    function updateTheme() {
        const isLight = root.dataset.theme === "light";

        themeButton.setAttribute("aria-pressed", String(isLight));

        themeButton.setAttribute(
            "aria-label",
            isLight ? "Ativar tema escuro" : "Ativar tema claro"
        );

        if (themeColor) {
            themeColor.content = isLight ? "#f5f7f8" : "#0b1014";
        }
    }

    function toggleTheme() {
        const currentTheme = root.dataset.theme;

        root.dataset.theme = currentTheme === "dark"
            ? "light"
            : "dark";

        updateTheme();
    }

    function updateProgress() {
        const total = habits.length;

        const completed = habits.filter(
            habit => habit.completed
        ).length;

        const percentage = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        completedCount.textContent = completed;
        totalCount.textContent = total;
        progressValue.textContent = `${percentage}%`;

        progressFill.style.width = `${percentage}%`;

        progressTrack.setAttribute(
            "aria-valuenow",
            percentage
        );

        habitCounter.textContent = total === 1
            ? "1 hábito"
            : `${total} hábitos`;
    }

    function createHabitElement(habit) {
        const item = document.createElement("article");

        item.className = "habit-item";

        if (habit.completed) {
            item.classList.add("is-completed");
        }

        const checkButton = document.createElement("button");

        checkButton.type = "button";
        checkButton.className = "habit-check";
        checkButton.dataset.action = "toggle";
        checkButton.dataset.id = habit.id;

        checkButton.setAttribute(
            "aria-pressed",
            String(habit.completed)
        );

        checkButton.setAttribute(
            "aria-label",
            habit.completed
                ? `Desmarcar ${habit.name}`
                : `Concluir ${habit.name}`
        );

        checkButton.textContent = habit.completed ? "✓" : "";

        const name = document.createElement("span");

        name.className = "habit-name";
        name.textContent = habit.name;

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = habit.id;

        deleteButton.setAttribute(
            "aria-label",
            `Excluir hábito ${habit.name}`
        );

        deleteButton.textContent = "×";

        item.append(checkButton, name, deleteButton);

        return item;
    }

    function renderHabits() {
        habitList.replaceChildren();

        if (habits.length === 0) {
            const emptyState = document.createElement("div");

            emptyState.className = "empty-state";

            const icon = document.createElement("div");

            icon.className = "empty-icon";
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = "✦";

            const title = document.createElement("h3");

            title.textContent = "Nenhum hábito por aqui";

            const description = document.createElement("p");

            description.textContent =
                "Adicione seu primeiro hábito e comece a acompanhar seu progresso.";

            emptyState.append(icon, title, description);
            habitList.append(emptyState);
        } else {
            habits.forEach(habit => {
                habitList.append(createHabitElement(habit));
            });
        }

        updateProgress();
    }

    function addHabit(event) {
        event.preventDefault();

        const name = habitInput.value.trim();

        if (!name) {
            formFeedback.textContent =
                "Digite o nome de um hábito.";

            habitInput.focus();

            return;
        }

        const alreadyExists = habits.some(
            habit =>
                habit.name.toLocaleLowerCase("pt-BR") ===
                name.toLocaleLowerCase("pt-BR")
        );

        if (alreadyExists) {
            formFeedback.textContent =
                "Esse hábito já está na sua lista.";

            habitInput.focus();

            return;
        }

        habits.push({
            id: nextId++,
            name,
            completed: false
        });

        formFeedback.textContent = "";

        habitForm.reset();

        renderHabits();

        habitInput.focus();
    }

    function handleHabitAction(event) {
        const button = event.target.closest(
            "button[data-action]"
        );

        if (!button || !habitList.contains(button)) {
            return;
        }

        const id = Number(button.dataset.id);
        const action = button.dataset.action;

        if (action === "toggle") {
            const habit = habits.find(
                item => item.id === id
            );

            if (habit) {
                habit.completed = !habit.completed;
            }
        }

        if (action === "delete") {
            habits = habits.filter(
                item => item.id !== id
            );
        }

        renderHabits();
    }

    habitForm.addEventListener("submit", addHabit);

    habitList.addEventListener(
        "click",
        handleHabitAction
    );

    themeButton.addEventListener(
        "click",
        toggleTheme
    );

    showCurrentDate();
    updateTheme();
    renderHabits();
})();
