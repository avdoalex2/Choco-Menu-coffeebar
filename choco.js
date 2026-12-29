// ΣΤΟΙΧΕΙΑ ΤΟΥ ΜΑΓΑΖΙΟΥ: συμπλήρωσε ανάμεσα στα εισαγωγικά.
// Ό,τι μείνει κενό δεν εμφανίζεται στη σελίδα.
const SHOP = {
    address: 'Λαρίσης 7, Αγιά & Ανάβρα',
    mapSearch: 'Λαρίσης 7, Αγιά',   // τι ψάχνει ο χάρτης όταν πατάνε τη διεύθυνση
    hours: '',          // π.χ. 'Κάθε μέρα 08:00 - 02:00'
    phone: '2494024012',
    instagram: '',      // μόνο το όνομα, χωρίς @
    wifiName: '',
    wifiPassword: ''
};

document.addEventListener('DOMContentLoaded', function () {
    const nav = document.getElementById('category-nav');
    const main = document.querySelector('main');
    const buttons = Array.from(nav.querySelectorAll('.category-btn'));
    const categories = buttons.map(btn => document.querySelector(btn.getAttribute('href')));
    const themeColor = document.querySelector('meta[name="theme-color"]');
    let current = -1;

    function show(index) {
        if (index === current || !categories[index]) return;
        const previous = current;
        current = index;

        buttons.forEach((btn, i) => {
            btn.classList.toggle('active-btn', i === index);
            if (i === index) btn.setAttribute('aria-current', 'true');
            else btn.removeAttribute('aria-current');
        });
        categories.forEach((cat, i) => {
            cat.classList.toggle('active-category', i === index);
            cat.classList.toggle('slide-in', i === index && previous !== -1);
        });
        nav.style.setProperty('--active', index);

        // Χρώματα σελίδας και περιεχόμενο ποτηριού (δες τα [data-theme] στο choco.css)
        document.documentElement.dataset.theme = categories[index].id;
        themeColor.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();

        if (previous === -1) return;

        // Η νέα κατηγορία έρχεται από την πλευρά προς την οποία κινούμαστε
        categories[index].style.setProperty('--from', index > previous ? '32px' : '-32px');

        // Αν έχουμε κατέβει χαμηλά, ξεκινάμε από την αρχή της νέας κατηγορίας
        const top = main.getBoundingClientRect().top + window.scrollY;
        if (window.scrollY > top) {
            window.scrollTo(0, top);
        }
        history.replaceState(null, '', buttons[index].getAttribute('href'));
    }

    buttons.forEach((btn, i) => {
        btn.addEventListener('click', function (event) {
            event.preventDefault();
            show(i);
        });
    });

    // Αλλαγή κατηγορίας με σύρσιμο του δαχτύλου δεξιά ή αριστερά
    let start = null;
    main.addEventListener('touchstart', function (event) {
        const t = event.touches[0];
        // Οι άκρες της οθόνης ανήκουν στην κίνηση "πίσω" του κινητού
        const nearEdge = t.clientX < 30 || t.clientX > window.innerWidth - 30;
        start = event.touches.length === 1 && !nearEdge ? { x: t.clientX, y: t.clientY } : null;
    }, { passive: true });
    main.addEventListener('touchend', function (event) {
        if (!start) return;
        const dx = event.changedTouches[0].clientX - start.x;
        const dy = event.changedTouches[0].clientY - start.y;
        start = null;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) {
            show(current + (dx < 0 ? 1 : -1));
        }
    }, { passive: true });
    main.addEventListener('touchcancel', function () { start = null; }, { passive: true });

    // Πρώτη εμφάνιση: οι Καφέδες, ή η κατηγορία του link (π.χ. .../#pota)
    show(Math.max(0, buttons.findIndex(btn => btn.getAttribute('href') === location.hash)));

    // --- Στοιχεία μαγαζιού ---
    function renderShop() {
        const list = document.getElementById('shop-info');
        list.textContent = '';
        function add(label, value, href) {
            if (!value) return;
            const li = document.createElement('li');
            li.append(label + ': ');
            const el = document.createElement(href ? 'a' : 'span');
            el.textContent = value;
            if (href) el.href = href;
            li.append(el);
            list.append(li);
        }
        add('Διεύθυνση', SHOP.address);
        add('Ωράριο', SHOP.hours);
        add('Τηλέφωνο', SHOP.phone);
        add('Instagram', SHOP.instagram && '@' + SHOP.instagram, 'https://www.instagram.com/' + SHOP.instagram + '/');
        add('Wi-Fi', SHOP.wifiName);
        add('Κωδικός Wi-Fi', SHOP.wifiPassword);
        list.hidden = !list.children.length;
    }

    // Κουμπιά για κλήση και χάρτη
    function addAction(text, href) {
        const a = document.createElement('a');
        a.textContent = text;
        a.href = href;
        document.getElementById('shop-actions').append(a);
    }
    if (SHOP.phone) addAction('Κλήση', 'tel:' + SHOP.phone.replace(/\s/g, ''));
    if (SHOP.address) {
        addAction('Οδηγίες στον χάρτη', 'https://www.google.com/maps/search/?api=1&query=' +
            encodeURIComponent(SHOP.mapSearch || SHOP.address));
    }

    renderShop();
});
