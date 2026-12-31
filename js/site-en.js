(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        const backToTop = document.getElementById('back-to-top');
        if (backToTop) {
            const updateBackToTop = function () {
                backToTop.style.display = window.scrollY > 300 ? 'block' : 'none';
            };
            window.addEventListener('scroll', updateBackToTop, { passive: true });
            backToTop.addEventListener('click', function (event) {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            updateBackToTop();
        }

        document.querySelectorAll('.nav-more').forEach(function (details) {
            document.addEventListener('click', function (event) {
                if (!details.contains(event.target)) details.removeAttribute('open');
            });
            document.addEventListener('keydown', function (event) {
                if (event.key === 'Escape') details.removeAttribute('open');
            });
        });

        const progress = document.getElementById('side-progress');
        if (progress) {
            const list = progress.querySelector('.side-progress-list');
            const fill = progress.querySelector('.side-progress-fill');
            const headings = Array.from(document.querySelectorAll('[data-progress-section] h3'))
                .filter(function (heading) { return !heading.querySelector('a'); });

            if (headings.length && list && fill) {
                headings.forEach(function (heading, index) {
                    if (!heading.id) heading.id = 'section-' + index;
                    heading.style.scrollMarginTop = '24px';
                    const item = document.createElement('li');
                    const link = document.createElement('a');
                    link.href = '#' + heading.id;
                    link.title = heading.textContent.trim();
                    link.textContent = link.title;
                    item.appendChild(link);
                    list.appendChild(item);
                });

                const items = Array.from(list.children);
                let ticking = false;
                const update = function () {
                    ticking = false;
                    const threshold = 140;
                    const doc = document.documentElement;
                    const max = doc.scrollHeight - window.innerHeight;
                    let active = 0;
                    headings.forEach(function (heading, index) {
                        if (heading.getBoundingClientRect().top <= threshold) active = index;
                    });
                    if (max > 0 && window.scrollY >= max - 2) active = headings.length - 1;
                    items.forEach(function (item, index) {
                        const isActive = index === active;
                        item.classList.toggle('active', isActive);
                        const link = item.querySelector('a');
                        if (isActive) link.setAttribute('aria-current', 'location');
                        else link.removeAttribute('aria-current');
                    });
                    const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
                    fill.style.height = (ratio * 100).toFixed(2) + '%';
                };
                const onScroll = function () {
                    if (ticking) return;
                    ticking = true;
                    window.requestAnimationFrame(update);
                };
                window.addEventListener('scroll', onScroll, { passive: true });
                window.addEventListener('resize', onScroll);
                window.addEventListener('load', onScroll);
                if ('ResizeObserver' in window) new ResizeObserver(onScroll).observe(document.body);
                update();
            }
        }

        document.querySelectorAll('.project-card[data-start][data-end]').forEach(function (card) {
            if (card.classList.contains('terminated')) {
                const badge = card.querySelector('.status-badge');
                if (badge) {
                    badge.textContent = 'Terminated';
                    badge.className = 'status-badge status-terminated';
                }
                card.classList.remove('ongoing');
                return;
            }
            const start = card.dataset.start.split('-').map(Number);
            const end = card.dataset.end.split('-').map(Number);
            const now = new Date();
            const total = (end[0] - start[0]) * 12 + end[1] - start[1];
            const elapsed = (now.getFullYear() - start[0]) * 12 + now.getMonth() + 1 - start[1];
            const percent = Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
            const bar = card.querySelector('.progress-bar');
            if (bar) bar.style.width = percent + '%';
            const badge = card.querySelector('.status-badge');
            if (badge) {
                const status = elapsed < 0 ? 'Upcoming' : elapsed > total ? 'Completed' : 'Ongoing';
                badge.textContent = status;
                badge.className = 'status-badge ' + (status === 'Ongoing' ? 'status-ongoing' : 'status-completed');
                card.classList.toggle('ongoing', status === 'Ongoing');
            }
        });
    });
})();
