(function () {
    var header = document.querySelector('.site-header');
    var navToggle = document.querySelector('.nav-toggle');
    if (header && navToggle) {
        navToggle.addEventListener('click', function () {
            header.classList.toggle('is-open');
        });
    }

    function setupCarousel() {
        var carousel = document.querySelector('[data-carousel]');
        if (!carousel) {
            return;
        }
        var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(carousel.querySelectorAll('.hero-dot'));
        var current = 0;
        var timer = null;
        function show(index) {
            if (!slides.length) {
                return;
            }
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, itemIndex) {
                slide.classList.toggle('active', itemIndex === current);
            });
            dots.forEach(function (dot, itemIndex) {
                dot.classList.toggle('active', itemIndex === current);
            });
        }
        function start() {
            stop();
            timer = window.setInterval(function () {
                show(current + 1);
            }, 5200);
        }
        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }
        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                var next = Number(dot.getAttribute('data-slide') || '0');
                show(next);
                start();
            });
        });
        carousel.addEventListener('mouseenter', stop);
        carousel.addEventListener('mouseleave', start);
        show(0);
        start();
    }

    function normalize(value) {
        return String(value || '').toLowerCase().trim();
    }

    function setupFilters() {
        var input = document.querySelector('[data-search-input]');
        var cards = Array.prototype.slice.call(document.querySelectorAll('.movie-card'));
        var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
        var yearButtons = Array.prototype.slice.call(document.querySelectorAll('[data-year]'));
        if (!cards.length) {
            return;
        }
        var activeFilter = '全部';
        var activeYear = '全部';
        function apply() {
            var keyword = input ? normalize(input.value) : '';
            cards.forEach(function (card) {
                var searchText = normalize(card.getAttribute('data-search'));
                var cardType = card.getAttribute('data-type') || '';
                var cardYear = card.getAttribute('data-year') || '';
                var matchKeyword = !keyword || searchText.indexOf(keyword) !== -1;
                var matchType = activeFilter === '全部' || cardType === activeFilter || searchText.indexOf(normalize(activeFilter)) !== -1;
                var matchYear = activeYear === '全部' || cardYear === activeYear;
                card.classList.toggle('is-hidden', !(matchKeyword && matchType && matchYear));
            });
        }
        if (input) {
            input.addEventListener('input', apply);
        }
        buttons.forEach(function (button) {
            if (button.getAttribute('data-filter') === '全部') {
                button.classList.add('active');
            }
            button.addEventListener('click', function () {
                activeFilter = button.getAttribute('data-filter') || '全部';
                buttons.forEach(function (item) {
                    item.classList.toggle('active', item === button);
                });
                apply();
            });
        });
        yearButtons.forEach(function (button) {
            if (button.getAttribute('data-year') === '全部') {
                button.classList.add('active');
            }
            button.addEventListener('click', function () {
                activeYear = button.getAttribute('data-year') || '全部';
                yearButtons.forEach(function (item) {
                    item.classList.toggle('active', item === button);
                });
                apply();
            });
        });
        apply();
    }

    function setupPlayers() {
        var shells = Array.prototype.slice.call(document.querySelectorAll('.player-shell'));
        shells.forEach(function (shell) {
            var video = shell.querySelector('video');
            var button = shell.querySelector('.play-overlay');
            if (!video || !button) {
                return;
            }
            var url = video.getAttribute('data-video-url');
            var ready = false;
            function loadAndPlay() {
                if (!url) {
                    return;
                }
                button.classList.add('is-hidden');
                if (!ready) {
                    if (video.canPlayType('application/vnd.apple.mpegurl')) {
                        video.src = url;
                        ready = true;
                        video.play().catch(function () {});
                    } else if (window.Hls && window.Hls.isSupported()) {
                        var hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
                        hls.loadSource(url);
                        hls.attachMedia(video);
                        hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
                            ready = true;
                            video.play().catch(function () {});
                        });
                        hls.on(window.Hls.Events.ERROR, function (event, data) {
                            if (data && data.fatal) {
                                try {
                                    hls.destroy();
                                } catch (error) {}
                                video.src = url;
                                ready = true;
                                video.play().catch(function () {});
                            }
                        });
                    } else {
                        video.src = url;
                        ready = true;
                        video.play().catch(function () {});
                    }
                } else {
                    video.play().catch(function () {});
                }
            }
            button.addEventListener('click', loadAndPlay);
            video.addEventListener('click', function () {
                if (video.paused) {
                    loadAndPlay();
                }
            });
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        setupCarousel();
        setupFilters();
        setupPlayers();
    });
})();
