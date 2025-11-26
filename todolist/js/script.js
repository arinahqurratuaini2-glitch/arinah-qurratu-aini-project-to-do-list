/* js/app.js - hanya 1 file javascript untuk seluruh project */
(function () {
    const form = document.getElementById('todo-form');
    const titleInput = document.getElementById('title');
    const dateInput = document.getElementById('dueDate');
    const titleError = document.getElementById('title-error');
    const dateError = document.getElementById('date-error');
    const listEl = document.getElementById('todo-list');
    const emptyMsg = document.getElementById('empty-msg');
    const filterEl = document.getElementById('filter');
    const searchEl = document.getElementById('search');
    const sortEl = document.getElementById('sort');
    const clearAllBtn = document.getElementById('clear-all');

    const STORAGE_KEY = 'my_todo_app_items_v1';

    let todos = [];

    /* ---------- utils ---------- */
    const todayStr = () => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d.toISOString().slice(0, 10);
    };

    function load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            todos = raw ? JSON.parse(raw) : [];
        } catch (e) {
            todos = [];
            console.error('Gagal memuat todos:', e);
        }
    }

    function save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }

    function isOverdue(dStr) {
        if (!dStr) return false;
        return new Date(dStr) < new Date(todayStr());
    }

    function isToday(dStr) {
        return dStr === todayStr();
    }

    function compareByDateAsc(a, b) {
        if (a.date < b.date) return -1;
        if (a.date > b.date) return 1;
        return 0;
    }
    function compareByDateDesc(a, b) { return compareByDateAsc(b, a) }

    /* ---------- rendering ---------- */
    function render() {
        const filter = filterEl.value;
        const q = searchEl.value.trim().toLowerCase();
        const sort = sortEl.value;

        let items = todos.slice();

        // filter
        items = items.filter(item => {
            if (filter === 'today') return isToday(item.date);
            if (filter === 'upcoming') return !isOverdue(item.date) && !isToday(item.date);
            if (filter === 'overdue') return isOverdue(item.date);
            return true; // all
        });

        // search
        if (q) {
            items = items.filter(i => i.title.toLowerCase().includes(q));
        }

        // sort
        if (sort === 'date-asc') items.sort(compareByDateAsc);
        else items.sort(compareByDateDesc);

        // render
        listEl.innerHTML = '';
        if (items.length === 0) {
            emptyMsg.style.display = 'block';
            return;
        } else {
            emptyMsg.style.display = 'none';
        }

        items.forEach(item => {
            const li = document.createElement('li');
            li.className = 'todo-item';
            li.dataset.id = item.id;

            const main = document.createElement('div');
            main.className = 'todo-main';

            const title = document.createElement('p');
            title.className = 'todo-title';
            title.textContent = item.title;

            const meta = document.createElement('div');
            meta.className = 'todo-meta';
            const dateText = item.date ? (new Date(item.date)).toLocaleDateString() : 'Tanpa tanggal';
            meta.textContent = `Tanggal: ${dateText}`;

            main.appendChild(title);
            main.appendChild(meta);

            // label
            const label = document.createElement('div');
            if (item.date) {
                if (isOverdue(item.date)) {
                    const span = document.createElement('span');
                    span.className = 'label overdue';
                    span.textContent = 'Terlambat';
                    label.appendChild(span);
                } else if (isToday(item.date)) {
                    const span = document.createElement('span');
                    span.className = 'label today';
                    span.textContent = 'Hari ini';
                    label.appendChild(span);
                } else {
                    const span = document.createElement('span');
                    span.className = 'label upcoming';
                    span.textContent = 'Akan datang';
                    label.appendChild(span);
                }
            }

            // actions
            const actions = document.createElement('div');
            actions.className = 'todo-actions';

            const delBtn = document.createElement('button');
            delBtn.className = 'icon-btn delete';
            delBtn.setAttribute('aria-label', 'Hapus tugas');
            delBtn.textContent = 'Hapus';
            delBtn.addEventListener('click', () => {
                if (confirm('Hapus tugas ini?')) {
                    removeTodo(item.id);
                }
            });

            actions.appendChild(delBtn);

            li.appendChild(main);
            li.appendChild(label);
            li.appendChild(actions);

            listEl.appendChild(li);
        });
    }

    /* ---------- manipulation ---------- */
    function addTodo(title, date) {
        const id = 't_' + Date.now();
        todos.push({ id, title: title.trim(), date: date || null });
        save();
        render();
    }

    function removeTodo(id) {
        todos = todos.filter(t => t.id !== id);
        save();
        render();
    }

    function clearAll() {
        if (!confirm('Apakah Anda yakin ingin menghapus SEMUA tugas?')) return;
        todos = [];
        save();
        render();
    }

    /* ---------- validation ---------- */
    function validateInputs(title, date) {
        let ok = true;
        titleError.textContent = '';
        dateError.textContent = '';

        if (!title || !title.trim()) {
            titleError.textContent = 'Judul tugas wajib diisi.';
            ok = false;
        } else if (title.trim().length > 200) {
            titleError.textContent = 'Judul terlalu panjang (maks 200 karakter).';
            ok = false;
        }

        if (!date) {
            dateError.textContent = 'Tanggal wajib diisi.';
            ok = false;
        } else {
            // tanggal minimal = hari ini
            const selected = new Date(date);
            selected.setHours(0, 0, 0, 0);
            const min = new Date(todayStr());
            min.setHours(0, 0, 0, 0);
            if (selected < min) {
                dateError.textContent = 'Tanggal tidak boleh sebelum hari ini.';
                ok = false;
            }
        }

        return ok;
    }

    /* ---------- events ---------- */
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        const title = titleInput.value;
        const date = dateInput.value;

        if (!validateInputs(title, date)) return;

        addTodo(title, date);
        form.reset();
        titleInput.focus();
    });

    filterEl.addEventListener('change', render);
    searchEl.addEventListener('input', render);
    sortEl.addEventListener('change', render);

    clearAllBtn.addEventListener('click', clearAll);

    // keyboard: Enter on search doesn't submit form
    searchEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') e.preventDefault();
    });

    /* init */
    load();
    render();
})();
