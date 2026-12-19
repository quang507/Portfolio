/**
 * Tương tác của trang portfolio
 *
 * 1. Lớp hạt phim
 * 2. Hiện dần khi cuộn tới
 * 3. Hero: vào trang và parallax
 * 4. Menu toàn màn hình, header khi cuộn
 * 5. Đồng hồ giờ TP.HCM ở footer
 * 6. Link tới dự án, danh sách công cụ
 * 7. Popup case study (openCaseStudy / closeCaseStudy)
 */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. CINEMATIC FILM GRAIN ATMOSPHERE (Automatic Injection)
  // =========================================================================
  if (!document.querySelector('.grain-overlay')) {
    const grain = document.createElement('div');
    grain.className = 'grain-overlay';
    grain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(grain);
  }

  // =========================================================================
  // 2. HIỆN DẦN KHI CUỘN TỚI
  // =========================================================================
  const targets = document.querySelectorAll(
    '.stat-card, .timeline-card-row, .accordion-item, .founder-editorial-row, .pricing-card, .dash-card, .stage-item, .project-work-card'
  );

  targets.forEach((el, idx) => {
    el.classList.add('framer-appear', 'will-animate');
    const delay = (idx % 3) + 1;
    el.classList.add(`framer-delay-${delay}`);
  });

  if (!prefersReduced && 'IntersectionObserver' in window) {
    const appearObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            appearObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '50px 0px 0px 0px' }
    );

    document.querySelectorAll('.framer-appear').forEach((el) => {
      appearObserver.observe(el);
    });
  } else {
    document.querySelectorAll('.framer-appear').forEach((el) => {
      el.classList.add('in-view');
    });
  }

  // Hero: bật hiệu ứng vào trang
  function triggerHeroEntrance() {
    const heroElements = document.querySelectorAll(
      '.site-header, .hero-planet, .hero-lens-ring-outer, .hero-lens-ring-inner, ' +
      '.hero-satellite-wrap, .hero-satellite-orb, .hero-streak, .hero-title-wrap, .hero-subtitle-wrap, ' +
      '.hero-slogan-block, .hero-services-list'
    );
    heroElements.forEach((el) => el.classList.add('hero-ready'));

    setTimeout(() => {
      const p = document.querySelector('.hero-planet');
      if (p) p.style.transition = 'none';
    }, 850);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(triggerHeroEntrance, 80));
  } else {
    setTimeout(triggerHeroEntrance, 80);
  }

  // =========================================================================
  // 3. HERO PARALLAX ON SCROLL
  // =========================================================================
  const hero = document.querySelector('.hero-section');
  const heroPlanet = document.querySelector('.hero-planet');
  const heroTitle = document.querySelector('.hero-title-wrap');

  if (hero && heroPlanet && !prefersReduced) {
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const rect = hero.getBoundingClientRect();
          const heroHeight = rect.height || 1;
          const progress = Math.min(Math.max(-rect.top / heroHeight, 0), 1);

          const scale = 1 - 0.12 * progress;
          const translateY = progress * 90;
          heroPlanet.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;

          if (heroTitle) {
            const titleY = progress * 40;
            heroTitle.style.transform = `translate3d(0, ${titleY.toFixed(1)}px, 0)`;
          }

          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // =========================================================================
  // 4. HERO SERVICE STEP SELECTION & SMOOTH NAVIGATION
  // =========================================================================
  const heroServiceItems = document.querySelectorAll('.hero-service-item');
  const serviceSection = document.getElementById('services');
  const accordionItemsList = document.querySelectorAll('.accordion-item');

  heroServiceItems.forEach((item, idx) => {
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', item.innerText.replace(/\s+/g, ' ').trim());

    const handleSelect = () => {
      heroServiceItems.forEach((x) => x.classList.remove('active'));
      item.classList.add('active');

      if (serviceSection) {
        const headerOffset = 90;
        const targetTop = serviceSection.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({
          top: targetTop,
          behavior: 'smooth'
        });

        if (accordionItemsList[idx]) {
          accordionItemsList.forEach((other) => other.classList.remove('open'));
          accordionItemsList[idx].classList.add('open');
          const header = accordionItemsList[idx].querySelector('.accordion-header');
          if (header) header.setAttribute('aria-expanded', 'true');
        }
      }
    };

    item.addEventListener('click', handleSelect);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSelect();
      }
    });
  });

  // =========================================================================
  // 5. ACCORDION (mở/đóng, hỗ trợ bàn phím)
  // =========================================================================
  const accordionItems = document.querySelectorAll('.accordion-item');
  if (accordionItems.length > 0) {
    accordionItems.forEach((item, index) => {
      const header = item.querySelector('.accordion-header');
      if (!header) return;

      header.setAttribute('role', 'button');
      header.setAttribute('tabindex', '0');
      header.setAttribute('aria-expanded', item.classList.contains('open') ? 'true' : 'false');
      header.setAttribute('aria-controls', `accordion-panel-${index}`);

      const body = item.querySelector('.accordion-body');
      if (body) body.id = `accordion-panel-${index}`;

      const toggleAccordion = () => {
        const isOpen = item.classList.contains('open');

        accordionItems.forEach((other) => {
          if (other !== item) {
            other.classList.remove('open');
            const h = other.querySelector('.accordion-header');
            if (h) h.setAttribute('aria-expanded', 'false');
          }
        });

        if (isOpen) {
          item.classList.remove('open');
          header.setAttribute('aria-expanded', 'false');
        } else {
          item.classList.add('open');
          header.setAttribute('aria-expanded', 'true');
        }
      };

      header.addEventListener('click', toggleAccordion);
      header.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleAccordion();
        }
      });
    });
  }

  // =========================================================================
  // 6. STAT COUNTER ANIMATION
  // =========================================================================
  const counters = document.querySelectorAll('[data-count]');

  function runCounter(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1000;
    const isYear = (target >= 1900 && target <= 2100 && !suffix);

    if (prefersReduced || isNaN(target)) {
      el.textContent = prefix + (isYear ? target.toString() : target.toLocaleString('vi-VN')) + suffix;
      return;
    }

    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(target * ease);
      el.textContent = prefix + (isYear ? current.toString() : current.toLocaleString('vi-VN')) + suffix;

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = prefix + (isYear ? target.toString() : target.toLocaleString('vi-VN')) + suffix;
      }
    }
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window && counters.length > 0) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    counters.forEach((c) => counterObserver.observe(c));
  } else {
    counters.forEach(runCounter);
  }

  // =========================================================================
  // 7. MENU TOÀN MÀN HÌNH
  // =========================================================================
  const menuTrigger = document.querySelector('.menu-trigger-btn');
  const menuOverlay = document.querySelector('.menu-overlay');
  const menuClose = document.querySelector('.menu-close-btn');

  function openMenu() {
    if (!menuOverlay) return;
    menuOverlay.classList.add('is-open');
    menuOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    if (!menuOverlay) return;
    menuOverlay.classList.remove('is-open');
    menuOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (menuTrigger) menuTrigger.addEventListener('click', openMenu);
  if (menuClose) menuClose.addEventListener('click', closeMenu);

  if (menuOverlay) {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOverlay.classList.contains('is-open')) closeMenu();
    });

    const navLinks = menuOverlay.querySelectorAll('.menu-overlay-nav a');
    navLinks.forEach((link) => link.addEventListener('click', closeMenu));
  }

  // Header dynamic blur and brand color transition on scroll
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const handleHeaderScroll = () => {
      if (window.scrollY > 50) {
        siteHeader.classList.add('is-scrolled');
      } else {
        siteHeader.classList.remove('is-scrolled');
      }
    };
    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll();
  }

  // =========================================================================
  // 8. LIVE TIMEZONE CLOCK (Asia/Ho_Chi_Minh • GMT+7)
  // =========================================================================
  function updateLiveClock() {
    const bottomBar = document.querySelector('.footer-bottom-bar');
    if (!bottomBar) return;

    let clockEl = bottomBar.querySelector('.live-clock');
    if (!clockEl) {
      const children = bottomBar.children;
      if (children.length >= 2) {
        children[1].innerHTML = `<div class="live-clock"><span class="clock-dot"></span> TP. Hồ Chí Minh, VN · <span id="clockTime">--:--:--</span> GMT+7</div>`;
      }
    }

    const timeSpan = document.getElementById('clockTime');
    if (!timeSpan) return;

    const now = new Date();
    const formatter = new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    timeSpan.textContent = formatter.format(now);
  }

  setInterval(updateLiveClock, 1000);
  updateLiveClock();

  // =========================================================================
  // 9. LINK TỚI DỰ ÁN (ảnh tròn và dòng kinh nghiệm ở mục Kinh nghiệm)
  //    Thẻ dự án là position: sticky nên đo trực tiếp sẽ lệch khi đang đứng
  //    bên dưới; tính vị trí tự nhiên từ đầu danh sách rồi cuộn tới đó.
  // =========================================================================
  document.querySelectorAll('[data-project]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const row = document.getElementById(link.getAttribute('data-project'));
      const stack = row && row.parentElement;
      if (!row || !stack) return;
      e.preventDefault();

      const gap = parseFloat(getComputedStyle(stack).rowGap) || 0;
      let top = stack.getBoundingClientRect().top + window.scrollY;
      for (const sib of stack.children) {
        if (sib === row) break;
        top += sib.offsetHeight + (parseFloat(getComputedStyle(sib).marginBottom) || 0) + gap;
      }

      window.scrollTo({ top: Math.max(top - 100, 0), behavior: prefersReduced ? 'auto' : 'smooth' });
      row.classList.add('partner-highlight');
      setTimeout(() => row.classList.remove('partner-highlight'), 1800);
    });
  });

  // =========================================================================
  // 10. COSMIC BACKGROUND VIDEOS (Autoplay Safeguard)
  // =========================================================================
  const bgVideos = document.querySelectorAll('.hero-cosmos-video, .footer-cosmos-video');
  bgVideos.forEach((vid) => {
    vid.muted = true;
    vid.setAttribute('playsinline', '');
    const playPromise = vid.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        const startPlay = () => {
          vid.play().catch(() => {});
          window.removeEventListener('click', startPlay);
          window.removeEventListener('scroll', startPlay);
          window.removeEventListener('touchstart', startPlay);
        };
        window.addEventListener('click', startPlay, { once: true });
        window.addEventListener('scroll', startPlay, { once: true });
        window.addEventListener('touchstart', startPlay, { once: true });
      });
    }
  });

  // =========================================================================
  // 11. PROJECT TIMELINE & GALLERY CARDS INTERACTIVITY
  // =========================================================================
  document.querySelectorAll('.project-work-card').forEach((card) => {
    const link = card.querySelector('.cs-trigger-btn') || card.querySelector('.project-work-link');
    const thumb = card.querySelector('.project-work-thumb');
    const title = card.querySelector('.project-work-title');
    if (link) {
      if (thumb) {
        thumb.addEventListener('click', (e) => {
          e.stopPropagation();
          link.click();
        });
      }
      if (title) {
        title.addEventListener('click', (e) => {
          e.stopPropagation();
          link.click();
        });
      }
    }
  });

  // Lightbox backdrop click to dismiss
  const lightboxEl = document.getElementById('lightbox');
  if (lightboxEl) {
    lightboxEl.addEventListener('click', (e) => {
      if (e.target === lightboxEl || e.target.classList.contains('lightbox')) {
        const closeBtn = lightboxEl.querySelector('.lb-close') || lightboxEl.querySelector('button');
        if (closeBtn) closeBtn.click();
      }
    });
  }

  // =========================================================================
  // 12. BRAND PARTNERS & PROJECTS INTERACTION
  // =========================================================================
  document.querySelectorAll('.brand-tag[data-target]').forEach((tag) => {
    tag.addEventListener('click', (e) => {
      const targetId = tag.getAttribute('data-target');
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerOffset = 80;
        const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({
          top: targetTop,
          behavior: 'smooth'
        });

        targetEl.classList.add('partner-highlight');
        setTimeout(() => {
          targetEl.classList.remove('partner-highlight');
        }, 1800);
      }
    });
  });

  // =========================================================================
  // 13. HEURISTIC INTERACTION EXPANSIONS (Timeline Cards & Tool Popover)
  // =========================================================================
  document.querySelectorAll('.timeline-card-row').forEach((row) => {
    const card = row.querySelector('.timeline-card');
    const csBtn = row.querySelector('[data-casestudy]');
    const link = row.querySelector('.timeline-view-link');
    if (card) {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a') || e.target.closest('button')) return;
        if (csBtn) {
          csBtn.click();
        } else if (link) {
          link.click();
        }
      });
    }
  });

  const toolBadges = document.querySelectorAll('.tools-badges-cluster .tool-badge');
  const toolsPopover = document.getElementById('toolsPopover');

  if (toolBadges.length && toolsPopover) {
    const setPopover = (open) => {
      toolsPopover.classList.toggle('open', open);
      toolsPopover.setAttribute('aria-hidden', String(!open));
    };

    toolBadges.forEach((badge) => {
      badge.addEventListener('click', (e) => {
        e.stopPropagation();
        setPopover(!toolsPopover.classList.contains('open'));
      });
    });

    document.addEventListener('click', (e) => {
      if (!toolsPopover.contains(e.target) && !e.target.closest('.tool-badge')) setPopover(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setPopover(false);
    });
  }

  const footerWatermark = document.querySelector('.footer-giant-brand-link');
  if (footerWatermark) {
    footerWatermark.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // =========================================================================
  // =========================================================================
  // 14. HỒ SƠ DỰ ÁN (cấu trúc mục linh hoạt theo đúng bản chất từng dự án)
  // =========================================================================
  const CASE_STUDIES = {
    hygge: {
      kicker: 'UX research và UI app di động · Đồ án khóa học',
      title: 'hygge, app tập trung không gây áp lực',
      subtitle: 'Đồ án khóa UX Research & Strategy, đề tài FOMO và mất phương hướng khi học. Làm từ nghiên cứu, persona và luồng tới 146 màn hình trên Figma, kèm một bản demo chạy được.',
      year: '2026',
      role: 'Làm một mình: nghiên cứu, UX/UI, minh họa và bản demo',
      scope: 'Nghiên cứu từ nguồn công khai, persona và hành trình, user story, sơ đồ trang, 13 luồng, design system, màn hình hi-fi, bản demo',
      tools: 'Figma · FigJam · Expo (React Native) · Google Flow',
      cover: 'media/hygge/cover.jpg',
      liveUrl: 'https://hygge-demo.vercel.app/?demo',
      liveLabel: 'Mở bản demo ↗',
      sections: [
        {
          heading: 'Người học vướng ở đâu',
          lead: 'Đề bài của khóa là FOMO và Purpose Paralysis: muốn học quá nhiều thứ nên không bắt đầu được thứ nào. Trong khuôn khổ khóa học tôi không phỏng vấn được người thật, nên gom bằng chứng từ review trên kho ứng dụng, diễn đàn và bài nghiên cứu công khai, rồi nhóm lại thành 6 insight, một persona và hành trình 5 chặng.',
          callout: 'Điều lặp lại nhiều nhất: người học cầm điện thoại lên để làm một việc, rồi bị kéo sang việc khác chỉ sau một chạm. Vì vậy hygge chỉ làm hai việc: giữ cho điện thoại yên trong lúc tập trung và ghi lại việc vừa làm xong.'
        },
        {
          heading: 'Một lượt tập trung',
          flow: [
            { step: '01 · MỞ APP', title: 'Vào thẳng căn phòng', desc: 'Không tài khoản, không màn hướng dẫn. Nhạc lofi đã bật, mở chỉ để nghe cũng được.' },
            { step: '02 · BẮT ĐẦU', title: 'Bấm FOCUS', desc: 'Lần đầu app hỏi một lần những app nào vẫn được mở. Chỉ chặn trong lúc đồng hồ chạy.' },
            { step: '03 · TRONG LƯỢT', title: 'Ghi ý chợt nhớ', desc: 'Ý vừa nảy ra được cất vào Archive để xử lý sau, không phải rời việc đang làm.' },
            { step: '04 · KẾT THÚC', title: 'Một dòng lên Tường', desc: 'Hết 25 hoặc 50 phút, viết một dòng về việc vừa làm rồi nghỉ.' }
          ],
          ia: {
            label: 'Những gì có trong file Figma',
            items: ['Tóm tắt nghiên cứu', 'Persona và hành trình', 'Concept', 'Sơ đồ trang', '13 luồng người dùng', 'Design system', '146 màn hình hi-fi']
          }
        },
        {
          heading: 'Các quyết định thiết kế',
          cards: [
            {
              title: 'Không hỏi gì trước khi vào phòng',
              desc: 'Mỗi quyền chỉ được hỏi khi lợi ích đã rõ: chặn app ở lần bấm FOCUS đầu tiên, thông báo ở lần nghỉ đầu tiên, tài khoản khi đã có thứ đáng giữ. Bước nào cũng bỏ qua được.'
            },
            {
              title: 'Căn phòng là bảng điều khiển',
              desc: 'Chạm cửa sổ để đổi mưa, tuyết hay gió; chạm lò sưởi để chỉnh lửa; chạm máy hát để chọn nhạc. Không có bảng cài đặt âm thanh riêng.'
            },
            {
              title: 'Phần thưởng không tạo áp lực',
              desc: 'Cứ 60 phút tập trung cộng dồn thì phòng có thêm một món đồ. Không streak, không xu, không thanh tiến độ, và nghỉ vài ngày cũng không mất gì.'
            },
            {
              title: 'Tường ghi lại bằng lời của người dùng',
              desc: 'Mỗi lượt để lại một dòng tự viết thay cho điểm số. Cuối tuần app cộng số phút tập trung, người dùng có thể gửi cho bạn bè nếu muốn.'
            }
          ]
        },
        {
          heading: 'Tìm hình cho căn phòng',
          steps: [
            {
              title: 'Hai hướng đầu bị loại',
              desc: 'Bản nền xanh navy với chữ có chân và ảnh chụp trông như giao diện AI dựng sẵn. Bản phòng 2D phẳng thì mất cảm giác có một chỗ để ngồi vào.'
            },
            {
              title: 'Chuyển sang phòng gác xép nhìn từ góc chéo',
              desc: 'Phòng có bàn học, lò sưởi, giường gác và thú cưng, thêm vùng sáng ấm của đèn và lửa. Bố cục dựng trên Figma, tranh hoàn thiện bằng Google Flow rồi tách lớp để cửa sổ, lò sưởi và máy hát bấm được.'
            },
            {
              title: 'Phòng lớn dần theo số phút tập trung',
              desc: 'Sau 9 món đồ, phòng nới thành hình chữ L có góc bếp và ban công. Xa hơn là thư viện, công viên và cái hồ để đổi chỗ ngồi.'
            }
          ]
        },
        {
          heading: 'Căn phòng và màn hình trong app',
          wide: true,
          gallery: [
            { title: 'Tranh phòng và hai màn chính của bản demo', images: [['media/hygge/rooms.jpg', 'Phòng ban ngày và ban đêm, bản vuông và bản chữ L'], ['media/hygge/app.jpg', 'Màn phòng và màn đang tập trung']] }
          ]
        },
        {
          heading: 'Hiện trạng',
          metrics: [
            { num: '146 màn hình', label: 'trong 13 luồng trên Figma, từ mở app tới chia sẻ tuần.' },
            { num: '31 user story', label: 'xếp ưu tiên theo MoSCoW và chia thành 3 bản phát hành.' },
            { num: 'Demo web', label: 'dựng bằng Expo. Chưa test với người dùng thật, mới qua các vòng tự chấm theo thang PURE.' }
          ]
        }
      ]
    },
    nyah: {
      kicker: 'Ảnh kiến trúc và landing page · Bất động sản',
      title: 'Ny\'ah Phú Định và Villa Ny\'ah',
      subtitle: 'Chụp ảnh căn mẫu, thiết kế và dựng landing page, rồi sửa bố cục theo bản ghi phiên Microsoft Clarity cho hai dự án nhà ở của Nhã Đạt.',
      year: '2025 – nay',
      role: 'Phụ trách hình ảnh và giao diện tại Nhã Đạt',
      scope: 'Chụp ảnh kiến trúc, thiết kế giao diện, dựng landing page, đọc heatmap và sửa form',
      tools: 'Figma · Clarity · GA4 · Search Console',
      cover: 'media/nyah-photo-2.jpg',
      liveUrl: 'https://polite-hamster-cf3510.netlify.app/',
      liveLabel: 'Xem landing page Villa Ny\'ah ↗',
      sections: [
        {
          heading: 'Người xem rời trang ở đâu',
          lead: 'Nhã Đạt bán nhà phố compound 50 căn ở Quận 8 và biệt thự ven sông. Người mua nhà giá trị lớn rất cảnh giác với ảnh phối cảnh 3D. Khi gắn Microsoft Clarity và GA4 lên bản trang đích đầu tiên, tôi thấy rõ ba điểm nghẽn làm khách rời trang trước khi kịp xem mặt bằng.',
          callout: 'Trên bản ghi phiên di động của Clarity, phần lớn người xem dừng cuộn ngay đoạn chữ giới thiệu đầu trang, chưa từng chạm tới khu vực mặt bằng tầng và nút đặt lịch ở cuối trang.',
          cards: [
            {
              title: 'Phối cảnh 3D thiếu sức thuyết phục',
              desc: 'Ảnh render bóng bẩy hoặc ảnh chụp bị lóa cửa sổ làm không gian trông giả, người xem thoát trang nhanh.'
            },
            {
              title: 'Thông tin quan trọng nằm quá sâu',
              desc: 'Khách vào bằng điện thoại từ quảng cáo muốn thấy ngay nhà thật, diện tích và hướng nhà, nhưng lại vướng khối văn bản mở đầu quá dài.'
            },
            {
              title: 'Form đăng ký gây ngại',
              desc: 'Hỏi nhiều thông tin cá nhân trong khi khách chỉ mới muốn hẹn ngày ghé xem nhà mẫu thực tế.'
            },
            {
              title: 'Đội sale tìm ảnh công trình quá lâu',
              desc: 'Kho tư liệu có hơn 10.000 file ảnh theo từng đợt thi công. Khách hỏi một góc phòng cụ thể là sale phải mở từng thư mục tìm bằng mắt.'
            }
          ]
        },
        {
          heading: 'Trước và sau khi đọc heatmap',
          compare: {
            beforeLabel: 'Bản đầu tiên',
            beforeItems: [
              'Mở đầu bằng phối cảnh 3D bóng bẩy và đoạn văn giới thiệu dài, khách lướt điện thoại bỏ đi trước khi thấy mặt bằng.',
              'Form đăng ký nằm ở cuối trang, hỏi nhiều trường nên tỷ lệ bỏ dở cao.',
              'Đội sale phải tìm tay trong hơn 10.000 file ảnh mỗi khi khách hỏi xem góc thực tế.'
            ],
            afterLabel: 'Bản sửa theo heatmap',
            afterItems: [
              'Đưa ảnh chụp HDR căn mẫu thật lên ngay màn hình đầu tiên, giữ được chi tiết nắng và cảnh ngoài cửa sổ.',
              'Cắt đoạn mở đầu dài, gom mặt bằng tầng, tiện ích và tiến độ thành các thẻ lướt nhanh; chỉnh tiêu đề theo từ khóa Search Console.',
              'Rút form đặt lịch còn đúng 2 ô (Tên, Số điện thoại), ghim thanh đặt lịch cố định ở mép màn hình và viết thêm công cụ Tìm Hình Quang (Python, CLIP, FAISS) cho đội sale.'
            ]
          }
        },
        {
          heading: 'Ảnh căn mẫu và giao diện trang đích',
          wide: true,
          gallery: [
            { title: 'Ảnh chụp thực tế và màn hình landing page', images: [['media/nyah-photo-1.jpg', 'Mặt tiền khu compound Ny\'ah Phú Định'], ['media/nyah-photo-2.jpg', 'Không gian căn mẫu'], ['media/nyah-photo-3.jpg', 'Góc nội thất chụp HDR'], ['media/shot-nyah-landing.jpg', 'Giao diện landing page Villa Ny\'ah']] }
          ]
        },
        {
          heading: 'Sau khi sửa',
          metrics: [
            { num: '2 ô nhập', label: 'trên form đặt lịch xem nhà mẫu sau khi lược bỏ các trường gây cản trở.' },
            { num: '< 2 giây', label: 'để truy xuất đúng góc ảnh cần gửi khách trong kho hơn 10.000 file.' },
            { num: '50 căn', label: 'compound Ny\'ah Phú Định dùng thống nhất một bộ ảnh thật từ web tới ấn phẩm.' }
          ]
        }
      ]
    },
    goi: {
      kicker: 'Nhận diện, design system và website · Xưởng in bao bì',
      title: 'Xưởng bao bì GÓI',
      subtitle: 'Làm nhận diện, chụp ảnh sản phẩm, sắp lại luồng đặt in hộp giấy trên website 11 trang và thiết kế hội thoại cho bot báo giá.',
      year: '2025 – 2026',
      role: 'Thiết kế nhận diện, giao diện và dựng web',
      scope: 'Kiến trúc thông tin, design system trên Figma, chụp ảnh mẫu, code 11 trang web và bot báo giá',
      tools: 'Figma · HTML/CSS/JS · Python · Gemini API',
      cover: 'media/goi-1.jpg',
      liveUrl: 'https://goi-v2.vercel.app',
      liveLabel: 'Mở website GÓI ↗',
      repoUrl: 'https://github.com/quang507/WebGoi',
      sections: [
        {
          heading: 'Chủ shop nhỏ vướng gì khi đặt in hộp',
          lead: 'Khách tìm đến xưởng GÓI phần lớn là chủ thương hiệu đồ ăn, mỹ phẩm, quà Tết quy mô nhỏ. Họ biết món hàng của mình nặng bao nhiêu nhưng lại không rành định lượng giấy GSM, sóng carton hay khuôn cấn bế. Ở chiều ngược lại, nhân viên xưởng phải gõ Excel tính khổ giấy bằng tay cho từng tin nhắn hỏi giá lẻ tẻ.',
          cards: [
            {
              title: 'Quá nhiều thuật ngữ nhà in',
              desc: 'Đọc chữ "Ivory 350gsm cán màng mờ" hay "hộp âm dương nắp chụp" không giúp khách hình dung hộp cầm trên tay cứng đến đâu.'
            },
            {
              title: 'Không biết bắt đầu từ bước nào',
              desc: 'Khách mới mở quán chưa có kích thước hộp, trong khi khách đặt in lại đã có sẵn quy cách. Một form báo giá kỹ thuật cứng nhắc sẽ làm nhóm khách mới bỏ cuộc.'
            },
            {
              title: 'Ngại hỏi vì sợ số lượng tối thiểu lớn',
              desc: 'Nhiều xưởng in giấu giá và giấu mức nhận in tối thiểu, khiến chủ shop nhỏ ngại nhắn tin hoặc hỏi xong mới biết vượt ngân sách.'
            },
            {
              title: 'Chờ báo giá tay quá lâu',
              desc: 'Giá hộp phụ thuộc ba chiều dài, rộng, cao để xếp số con trên tờ giấy in lớn cộng thêm công gia công, nhân viên tính nhẩm chậm và dễ lệch giá giữa các ca.'
            }
          ]
        },
        {
          heading: 'Kiến trúc luồng đặt hàng trên 11 trang',
          lead: 'Trên Figma, tôi tách hành trình trên web thành hai lối đi song song tùy theo mức độ sẵn sàng của người mua, thay vì dồn tất cả vào một biểu mẫu kỹ thuật.',
          flow: [
            { step: 'BƯỚC 01', title: 'Chọn theo món bán', desc: 'Xem danh mục hộp có sẵn chia theo thực phẩm, mỹ phẩm, quà Tết.' },
            { step: 'BƯỚC 02', title: 'So bảng giá Set 100', desc: 'Đặt 3 gói bao bì cạnh nhau, công khai mức nhận in từ 100 hộp.' },
            { step: 'BƯỚC 03', title: 'Nhắn tự do cho Bot', desc: 'Gõ món cần đựng hoặc kích thước, bot tự quy ra khổ giấy và trả giá.' },
            { step: 'BƯỚC 04', title: 'Chốt maket với xưởng', desc: 'Chuyển toàn bộ quy cách vừa tính sang kỹ thuật viên để dựng khuôn.' }
          ],
          ia: {
            label: 'Sơ đồ 11 trang trên hệ thống web GÓI',
            items: ['Trang chủ', 'Mẫu hộp có sẵn', 'Bảng giá Set 100', 'Thiết kế riêng', 'Quy trình sản xuất', 'Dịch vụ gia công', 'Tin tức ngành in', 'Về xưởng GÓI', 'Liên hệ & Nhận mẫu', 'Chính sách bảo hành', 'Quản trị đơn']
          }
        },
        {
          heading: 'Design system lấy từ thanh kiểm màu của nhà in',
          lead: 'Tôi đưa chính dải thanh kiểm màu CMYK và nhũ vàng ép kim trên tờ in offset vào hệ biến màu trên Figma, kết hợp chữ có chân Lora cho tiêu đề thương hiệu, Inter cho nội dung và JetBrains Mono cho thông số kích thước, đơn giá. Sau đó tôi tự viết script tools/figma2html.mjs để sinh tự động các lớp CSS từ file thiết kế, giữ giao diện code khớp với Figma.',
          swatches: [
            { color: '#121212', name: 'Ink Strong (K)', hex: '#121212', role: 'Mực đen chủ đạo, chữ chính & nút hành động' },
            { color: '#A67C2E', name: 'Gold Foil', hex: '#A67C2E', role: 'Nhấn chi tiết nhũ ép kim & dòng hộp cao cấp' },
            { color: '#F7F7F7', name: 'Paper Light', hex: '#F7F7F7', role: 'Nền giấy sáng làm nổi ảnh chụp vật liệu hộp' },
            { color: 'linear-gradient(90deg, #00A0E9 0 33%, #E4007F 33% 66%, #FFF100 66% 100%)', name: 'Dải kiểm màu CMY', hex: '#00A0E9 · #E4007F · #FFF100', role: 'Dấu nhận diện ngành in ở thanh đầu thẻ' }
          ],
          compare: {
            beforeLabel: 'Cách đặt hộp truyền thống',
            beforeItems: [
              'Bắt khách tự khai định lượng GSM, loại sóng carton và kiểu cán màng dù chưa cầm mẫu giấy bao giờ.',
              'Giấu giá và giấu mức nhận in tối thiểu, khách hỏi xong mới biết vượt ngân sách.',
              'Nhân viên ngồi gõ Excel tính tay từng kích thước hộp, phản hồi chậm và dễ lệch giá giữa các ca.'
            ],
            afterLabel: 'Trải nghiệm mới trên GÓI',
            afterItems: [
              'Chọn bằng ảnh chụp cận gân giấy, vết ép kim và món đồ đựng thật bên trong.',
              'Công khai 3 gói "Set 100" ngay đầu trang bảng giá để chủ shop nhỏ yên tâm đặt thử từ 100 hộp.',
              'Bot đọc tin nhắn tự do qua Gemini API, tự tính khổ trải giấy, hao hụt và trả giá theo mốc số lượng (đã thử trên 1.400 đơn mẫu).'
            ]
          }
        },
        {
          heading: 'Ảnh chụp danh mục bao bì',
          wide: true,
          gallery: [
            { title: 'Ảnh sản phẩm chụp cho hệ thống danh mục web', images: [['media/goi-1.jpg', 'Hộp giấy kraft cửa sổ mica in họa tiết Đông Hồ'], ['media/goi-2.jpg', 'Hộp cứng âm dương ép kim kèm khay nhung định hình']] }
          ]
        },
        {
          heading: 'Quy mô hệ thống',
          metrics: [
            { num: '11 trang', label: 'từ trang chủ, mẫu hộp, bảng giá Set 100, quy trình tới trang quản trị.' },
            { num: '1.400 đơn', label: 'mẫu dùng để thử cách tính khổ giấy của bot.' },
            { num: 'Vài giây', label: 'để khách nhận báo giá sơ bộ theo mốc số lượng ngay trên khung chat.' }
          ]
        }
      ]
    },
    radar: {
      kicker: 'Thiết kế sản phẩm · Web tìm nhà đất',
      title: 'NhaDat Radar',
      subtitle: 'Trang tìm nhà đất gom tin từ 9 nguồn, gộp tin trùng, đặt lên bản đồ và có sẵn công cụ tính tiền vay. Thiết kế cho điện thoại trước trên Figma, rồi dựng bằng Next.js.',
      year: '2025',
      role: 'Làm một mình: thiết kế sản phẩm và dựng web',
      scope: 'Luồng người dùng, design system, prototype 375px, bản đồ tương tác, pipeline dữ liệu',
      tools: 'Figma · Next.js 15 · TypeScript · Supabase (PostGIS, pgvector) · Playwright · Gemini',
      cover: 'media/shot-nhadat-radar.jpg',
      liveUrl: 'https://nhadatradar.com',
      liveLabel: 'Mở nhadatradar.com ↗',
      repoUrl: 'https://github.com/quang507/NhaDat-Radar',
      figmaUrl: 'https://www.figma.com/design/ovoxnSrm4hFhFnfjiI5UTA/Nhadatradar.com',
      sections: [
        {
          heading: 'Người tìm nhà vướng ở đâu',
          lead: 'Người tìm nhà ở Việt Nam thường phải mở cùng lúc nhiều trang rao vặt. Cùng một căn nhà bị 5, 6 môi giới đăng lại với tiêu đề, diện tích và mức giá khác nhau; danh sách tin dạng thẻ rời rạc lại giấu mất vị trí thực tế của căn nhà so với mặt bằng giá khu vực.',
          cards: [
            {
              title: 'Tin đăng trùng lặp làm nhiễu kết quả',
              desc: 'Người xem lướt qua hàng chục thẻ tin nhưng thực chất chỉ xoay quanh vài căn cũ được đăng lại với ảnh và chữ khác.'
            },
            {
              title: 'Thiếu bối cảnh không gian trên bản đồ',
              desc: 'Đọc thẻ tin dạng chữ không biết căn nhà cách trục đường lớn bao xa và đắt hay rẻ hơn các căn lân cận trong cùng phường.'
            },
            {
              title: 'Bộ lọc nhiều cấp cồng kềnh trên điện thoại',
              desc: 'Nhu cầu thực tế thường là một câu gộp như "nhà gần trường ở Quận 8, dưới 9 tỷ, hẻm ô tô", phải bấm qua nhiều tầng dropdown rất mất công.'
            },
            {
              title: 'Thiếu công cụ kiểm chứng tài chính tại chỗ',
              desc: 'Xem tin xong người mua vẫn phải tự mở bảng tính ngoài để nhẩm tiền trả góp hàng tháng hoặc đắn đo nên mua hay tiếp tục thuê.'
            }
          ]
        },
        {
          heading: 'Luồng của người mua trên điện thoại (375px)',
          flow: [
            { step: '01 · TÌM KIẾM', title: 'Hỏi tự nhiên & Bản đồ', desc: 'Gõ câu tiếng Việt hoặc khoanh vùng trực tiếp trên bản đồ PostGIS.' },
            { step: '02 · LƯU TRỮ', title: 'Lưu tin không cần tài khoản', desc: 'Thả tim lưu vào máy ngay, chỉ đồng bộ tài khoản khi khách muốn nhận email báo tin mới.' },
            { step: '03 · ĐỐI CHIẾU', title: 'So giá & Tính dòng tiền', desc: 'Xem định giá AI, biểu đồ giá quận, so sánh tỷ suất thuê hay mua và lãi vay.' },
            { step: '04 · LIÊN HỆ', title: 'Nhắn Zalo kèm mã căn', desc: 'Thanh Gọi và Zalo ghim đáy màn hình 44px, tự điền sẵn mã tin để hỏi ngay.' }
          ]
        },
        {
          heading: 'Các quyết định thiết kế và bộ màu',
          swatches: [
            { color: '#10B981', name: 'Emerald 500', hex: '#10B981', role: 'Nút liên hệ chính, huy hiệu tin đã xác thực' },
            { color: '#0F172A', name: 'Slate 900', hex: '#0F172A', role: 'Nền chế độ tối & chữ tiêu đề độ tương phản cao' },
            { color: '#F8FAFC', name: 'Slate 50', hex: '#F8FAFC', role: 'Bề mặt thẻ sáng trên lưới 4pt, bo góc 2–4px' },
            { color: '#F59E0B', name: 'Amber Signal', hex: '#F59E0B', role: 'Nhãn cảnh báo tin rao có dấu hiệu giá ảo' }
          ],
          cards: [
            {
              title: 'Gỡ rào cản đăng nhập ở bước Lưu tin yêu thích',
              desc: 'Thay vì bật popup ép đăng ký tài khoản ngay lần đầu khách bấm nút Yêu thích, tôi lưu tạm danh sách vào localStorage và tự đồng bộ lên cơ sở dữ liệu khi họ chủ động đăng nhập sau đó.'
            },
            {
              title: 'Tách hai luồng liên hệ theo nguồn tin',
              desc: 'Trên Figma tôi tách rõ: tin ký gửi trực tiếp cho Radar thì nút Zalo chép sẵn mã căn để đầu mối trực tra cứu ngay; tin gom tự động từ nguồn ngoài thì dẫn minh bạch về bài gốc.'
            },
            {
              title: 'Đặt bộ công cụ tài chính vào cùng mạch xem tin',
              desc: 'Bốn trang Định giá AI, Thống kê bản đồ giá theo quận, So sánh Thuê hay Mua và Máy tính lãi vay dư nợ giảm dần dùng trực tiếp dữ liệu thật đang có trên sàn.'
            },
            {
              title: 'Tự động chuẩn hóa và gắn cờ tin giá ảo 2 lần mỗi ngày',
              desc: 'Crawler quét dữ liệu định kỳ lúc 9 giờ và 15 giờ, dùng Gemini tách giá/m² từ văn bản tự do, gộp các bài đăng trùng một căn nhà và đánh dấu những tin lệch xa mặt bằng khu vực.'
            }
          ]
        },
        {
          heading: 'Giao diện và sơ đồ luồng dữ liệu',
          wide: true,
          gallery: [
            { title: 'Màn hình trang chủ và kiến trúc xử lý tin đa nguồn', images: [['media/shot-nhadat-radar.jpg', 'Giao diện trang chủ NhaDat Radar'], ['media/thumb/radar-diagram.jpg', 'Sơ đồ luồng cào tin, chuẩn hóa AI và hiển thị web']] }
          ]
        },
        {
          heading: 'Số liệu đang chạy',
          metrics: [
            { num: '22.735 tin', label: 'ở 116 quận huyện đã qua bước lọc trùng, chuẩn hóa và gắn tọa độ bản đồ.' },
            { num: '19.800', label: 'lượt hiển thị tự nhiên trên Google từ 20/8 đến 18/11/2026 (Search Console).' },
            { num: '190', label: 'lượt nhấp từ tìm kiếm Google trong 3 tháng đầu, vị trí trung bình 17,5.' }
          ]
        }
      ]
    },
    chatbot: {
      kicker: 'Thiết kế hội thoại · Màn hình nhà mẫu',
      title: 'Chatbot Nhã Đạt và màn hình tự lật slide',
      subtitle: 'Chatbot trên web chỉ trả lời từ dữ liệu đã duyệt của dự án, và màn hình TV 75 inch ở nhà mẫu tự đổi slide theo lời tư vấn viên.',
      year: '2025 – 2026',
      role: 'Làm một mình: thiết kế luồng tương tác và dựng sản phẩm',
      scope: 'Thiết kế hội thoại, RAG dữ liệu dự án, giao diện trình chiếu rảnh tay, màn hình điều phối cho sale',
      tools: 'Next.js 14 · TypeScript · Gemini · Deepgram · Bun + ElysiaJS · WebSocket',
      cover: 'media/shot-nha-dat-chatbot.jpg',
      liveUrl: 'https://nha-dat-chatbot.vercel.app',
      liveLabel: 'Dùng thử chatbot ↗',
      repoUrl: 'https://github.com/quang507/NhaDat-chatbot',
      sections: [
        {
          heading: 'Hai tình huống dùng ở Nhã Đạt',
          lead: 'Hệ thống này phục vụ hai tình huống hoàn toàn khác nhau của dự án Ny\'ah Phú Định: một là khách tự tra giá, pháp lý, đường đi trên website vào buổi tối khi không có sale trực; hai là buổi tiếp khách trực tiếp bên sa bàn ở nhà mẫu với màn hình TV 75 inch đặt dọc.',
          callout: 'Khi đứng tư vấn trực tiếp trước sa bàn, việc sale phải quay lưng lại cầm chuột hay bấm remote tìm slide mặt bằng làm cuộc trò chuyện bị ngắt quãng.'
        },
        {
          heading: 'Ở nhà mẫu: một màn cho khách, một màn cho sale',
          lead: 'Để TV tự chuyển đúng hình mặt bằng hay chính sách thanh toán theo câu chuyện mà không làm lộ các dòng chữ kỹ thuật lên màn hình khách đang nhìn, tôi tách thành hai màn hình riêng.',
          flow: [
            { step: '01 · NGHE', title: 'Bắt giọng tiếng Việt 3 tầng', desc: 'Deepgram Nova có tăng cường từ khóa tên dự án, tự chuyển sang Gemini và Whisper nếu nghẽn.' },
            { step: '02 · PHA 1 (~14MS)', title: 'Bật slide tĩnh tức thì', desc: 'Khớp từ khóa chủ đề qua máy trạng thái TypeScript để đổi hình ngay không chờ LLM.' },
            { step: '03 · PHA 2', title: 'Tinh chỉnh theo ngữ cảnh', desc: 'Mô hình ngôn ngữ đọc sâu ý câu hỏi để bổ sung chi tiết lên slide kèm bộ nhớ đệm.' },
            { step: '04 · ĐIỀU PHỐI', title: 'Tab /sale & Điện thoại', desc: 'Sale nhìn màn phụ biết TV vừa nghe câu gì, chủ động khóa slide hoặc chọn nhanh chủ đề tiếp theo.' }
          ],
          ia: {
            label: '6 phân hệ giao diện trong cùng một mã nguồn',
            items: ['/ (Khung chat chính)', '/embed (Widget nhúng WordPress)', '/slide (Màn TV 75" khách xem)', '/sale (Tab theo dõi ngầm cho Sale)', '/companion (Điều khiển từ điện thoại)', '/admin (Quản trị tài liệu & Reindex)']
          }
        },
        {
          heading: 'Giữ cho AI không trả lời bịa',
          cards: [
            {
              title: 'Khóa số liệu vào bảng mã căn và bộ hỏi đáp chuẩn',
              desc: 'Với tài sản tiền tỷ, AI trả lời sai diện tích hay chiết khấu là mất khách. Khi khách hỏi đích danh "căn 3" hay "lô 05", hệ thống tra thẳng bảng mã căn để trả đúng diện tích, giá và tình trạng bán; các câu hỏi chung chỉ rút từ tài liệu đã duyệt qua chỉ mục gemini-embedding-001.'
            },
            {
              title: 'Chuyển câu hỏi đường đi sang Google Maps thật',
              desc: 'Mô hình ngôn ngữ hay đoán sai số phút di chuyển. Mọi câu hỏi về lộ trình tới nhà mẫu đều được điều hướng sang Google Maps Directions API để trả đúng số km và thời gian thực tế.'
            },
            {
              title: 'Màn của khách sạch, sale điều khiển ở màn phụ',
              desc: 'Tab theo dõi /sale nối với tab TV /slide qua BroadcastChannel ngay trong trình duyệt. Tư vấn viên thấy rõ câu vừa nói được chấm bao nhiêu điểm, trúng từ khóa nào và có dãy nút gợi ý chủ đề chưa chiếu mà không đè bất kỳ bảng điều khiển nào lên TV của khách.'
            },
            {
              title: 'Bắt lead tự nhiên trong mạch chat và chạy bền trên mạng LAN',
              desc: 'Khi khách gõ số điện thoại vào khung chat, hệ thống tự ghi nhận phiên hỏi đáp và gửi thông báo ngay về Telegram đội kinh doanh. Ở nhà mẫu, máy mini-PC chạy Bun và ElysiaJS giúp lật slide mượt ngay cả khi đường truyền internet bên ngoài chập chờn.'
            }
          ]
        },
        {
          heading: 'Thông số hệ thống',
          metrics: [
            { num: '~14 ms', label: 'độ trễ bật slide tĩnh ở Pha 1 qua máy chủ mạng LAN tại nhà mẫu.' },
            { num: '6 giao diện', label: 'khung chat chính, widget nhúng WordPress, TV nhà mẫu, tab theo dõi, điện thoại điều khiển và trang quản trị.' },
            { num: '3 tầng STT', label: 'nhận diện giọng nói tiếng Việt tự động chuyển đổi dự phòng.' }
          ]
        }
      ]
    },
    nyahprint: {
      kicker: 'Hệ thống ấn phẩm thương hiệu · Bất động sản',
      title: 'Ny\'ah Phú Định: bộ ấn phẩm bán hàng',
      subtitle: 'Từ một câu định vị, tôi làm sale kit, datasheet mẫu nhà, biển bảng ở công trường và bài fanpage trong 18 tháng.',
      year: '2025 – nay',
      role: 'Phụ trách hình ảnh dự án tại Nhã Đạt',
      scope: 'Định hướng thị giác, thiết kế tài liệu kinh doanh, bình file in thi công, nội dung hình ảnh fanpage',
      tools: 'Illustrator · Photoshop · InDesign',
      cover: 'media/npd/cover.jpg',
      liveUrl: 'https://www.facebook.com/nhaphonyah2016',
      liveLabel: 'Fanpage dự án ↗',
      sections: [
        {
          heading: 'Một câu định vị dùng cho mọi ấn phẩm',
          lead: 'Ny\'ah Phú Định là khu nhà phố compound 50 căn tại Quận 8 với ba dòng sản phẩm Fusion, Opus và Cosmo. Thay vì mỗi đợt mở bán vẽ một kiểu rời rạc, tôi dựng cụm chữ chủ đạo "Sống đẹp hơn chung cư, sinh lời hơn thổ cư" thành một khối đồ họa gốc rồi co giãn tỷ lệ cho mọi vật liệu từ tờ gấp cầm tay đến hàng rào tôn dài ngoài công trường.',
          cards: [
            {
              title: 'Sale kit mở đầu bằng đúng một con số',
              desc: 'Trang vị trí chỉ nhấn mạnh "18 phút đến Quận 1" để định vị khoảng cách, sau đó đặt ba dòng nhà cạnh nhau trên cùng một mặt trang giúp khách so sánh ngay khi nghe tư vấn.'
            },
            {
              title: 'Datasheet phân biệt mẫu nhà bằng mã màu',
              desc: 'Cả 5 tờ thông số kỹ thuật giữ chung một lưới bố cục gồm mặt cắt đứng, diện tích từng phòng, mặt bằng tầng và vị trí lô đất. Mỗi mẫu mang một màu nền riêng để sale rút đúng tờ ngay trên bàn tiếp khách.'
            },
            {
              title: 'File in dựng chuẩn theo kích thước khung thực địa',
              desc: 'Từ bạt hàng rào công trường, cờ phướn, bảng tên từng phòng nhà mẫu cho đến khung tranh 77,5 × 155 cm đều được đo thực tế tại chỗ lắp trước khi xuất file in.'
            },
            {
              title: 'Nhịp bài đăng fanpage xoay quanh công năng ở thật',
              desc: 'Mỗi bài chỉ nói về một chi tiết của căn nhà như garage đỗ xe, sân thượng, góc tường bo tròn hay khu giặt sấy. Các dịp lễ đổi chất liệu minh họa nhưng giữ nguyên trục đặt logo và chữ.'
            }
          ]
        },
        {
          heading: 'Thư viện ấn phẩm thực tế',
          wide: true,
          gallery: [
            { title: 'Thông điệp chủ đạo', images: [['media/npd/typo.jpg', 'Khối chữ thông điệp'], ['media/npd/standee-compound.jpg', 'Standee'], ['media/npd/standee-cong.jpg', 'Standee cổng'], ['media/npd/backdrop-1.jpg', 'Bảng "Sống đẹp hơn chung cư"'], ['media/npd/backdrop-2.jpg', 'Bảng "Sinh lời hơn thổ cư"']] },
            { title: 'Sale kit', images: [['media/npd/salekit-1.jpg', 'Sale kit, bìa'], ['media/npd/salekit-2.jpg', 'Sale kit, vị trí'], ['media/npd/salekit-4.jpg', 'Sale kit, kết nối'], ['media/npd/salekit-5.jpg', 'Sale kit, ba mẫu nhà']] },
            { title: 'Leaflet', images: [['media/npd/leaflet-1.jpg', 'Leaflet, mặt 1'], ['media/npd/leaflet-2.jpg', 'Leaflet, mặt 2']] },
            { title: 'Datasheet mẫu Cosmo Gen 2', images: [['media/npd/ds-1.jpg', 'Datasheet, bìa'], ['media/npd/ds-3.jpg', 'Mặt cắt và diện tích'], ['media/npd/ds-4.jpg', 'Mặt bằng từng tầng'], ['media/npd/ds-2.jpg', 'Vị trí trên sơ đồ phân lô']] },
            { title: 'In ấn và thi công tại nhà mẫu & công trường', images: [['media/npd/hangrao.jpg', 'Hàng rào công trường'], ['media/npd/khung-cosmo.jpg', 'Khung tranh 77,5 × 155 cm'], ['media/npd/co-phuon.jpg', 'Cờ phướn'], ['media/npd/standee-bangiao.jpg', 'Standee lễ bàn giao'], ['media/npd/standee-opus.jpg', 'Standee mẫu Opus'], ['media/npd/khung-ngang.jpg', 'Khung ngang 108,5 × 30 cm'], ['media/npd/bang-ten.jpg', 'Bảng tên phòng']] },
            { title: 'Chuỗi bài đăng công năng kiến trúc', images: [['media/npd/post-santhuong.jpg', 'Sân thượng'], ['media/npd/post-bogoc.jpg', 'Góc bo tròn'], ['media/npd/post-garage-2.jpg', 'Garage'], ['media/npd/post-garage-1.jpg', 'Garage'], ['media/npd/6-dac-quyen.jpg', 'Sáu đặc điểm của nhà'], ['media/npd/post-master.jpg', 'Master suite'], ['media/npd/post-giatsay.jpg', 'Giặt sấy tại bếp'], ['media/npd/post-bep.jpg', 'Bếp'], ['media/npd/post-showroom.jpg', 'Showroom tại nhà']] },
            { title: 'Biến tấu theo dịp lễ', images: [['media/npd/le-2010.jpg', '20/10'], ['media/npd/le-halloween.jpg', 'Halloween'], ['media/npd/le-trungthu.jpg', 'Trung thu'], ['media/npd/le-giangsinh.jpg', 'Giáng sinh']] }
          ]
        },
        {
          heading: 'Khối lượng triển khai',
          metrics: [
            { num: '1 hệ nhận diện', label: 'dùng chung từ tài liệu cầm tay, biển bảng công trường tới mạng xã hội.' },
            { num: '5 bộ datasheet', label: 'chuẩn hóa cùng một khung lưới thông số và hệ mã màu mẫu nhà.' },
            { num: '18 tháng', label: 'duy trì hình ảnh liên tục trên fanpage dự án từ 4/2025 tới 10/2026.' }
          ]
        }
      ]
    },
    lincoln: {
      kicker: 'Video 3D · Bài test tuyển dụng',
      title: 'Lancaster Lincoln: 15 giây cho căn A.09.03',
      subtitle: 'Dựng căn hộ 3D từ chính nét vẽ trong file PDF của đề bài, đặt ánh sáng theo hướng căn hộ và làm phần chữ trong Remotion.',
      year: '11/2026',
      role: 'Làm một mình',
      scope: 'Đối chiếu bản vẽ CAD/PDF, bóc nét vector, dựng 3D Blender, motion typography, âm thanh',
      tools: 'Blender · Remotion · Python',
      cover: 'media/ttg/poster.jpg',
      video: 'media/ttg/lincoln-a0903.mp4',
      sections: [
        {
          heading: 'Đề bài và chỗ lệch giữa email với bản vẽ',
          lead: 'Đề bài gửi kèm file PDF mặt bằng tầng 9 đến 18 của tháp A, yêu cầu dựng một video tối đa 15 giây dẫn người xem từ tổng thể mặt bằng tầng vào chi tiết căn hộ A.09.03 với đầy đủ khối 3D, vật liệu, bóng đổ, mã căn và diện tích.',
          callout: 'Khi rà kỹ hồ sơ trước khi dựng, tôi phát hiện email giao đề ghi căn 4 phòng ngủ nhưng bản vẽ kỹ thuật PDF lại thể hiện 3 phòng ngủ. Với sản phẩm bất động sản, bản vẽ kỹ thuật là gốc pháp lý nên tôi dựng chuẩn theo PDF và ghi chú rõ điểm chênh này trong thư nộp bài.'
        },
        {
          heading: 'Nhịp dựng trong khung trần 15 giây',
          flow: [
            { step: '00S – 04S', title: 'Định vị trên mặt bằng tầng', desc: 'Mở toàn cảnh mặt bằng tầng 9-18 tháp A và khoanh sáng vị trí căn góc A.09.03.' },
            { step: '04S – 10S', title: 'Mọc tường từ bản vẽ 2D', desc: 'Tách riêng mặt bằng căn, đẩy hệ tường và nội thất mọc thẳng từ nét vẽ 2D lên khối 3D.' },
            { step: '10S – 15S', title: 'Ánh sáng & Thông số chốt', desc: 'Đổ nắng chiều theo đúng hướng Tây Nam - Tây Bắc của căn hộ, hiện mã căn và diện tích.' }
          ]
        },
        {
          heading: 'Lựa chọn kỹ thuật trong quá trình dựng',
          cards: [
            {
              title: 'Loại bỏ phương án sinh 3D bằng AI, bóc thẳng nét vector từ PDF',
              desc: 'Ở vài bản nháp đầu, tôi thử dùng công cụ AI dựng khối nhanh nhưng vách ngăn bị xô lệch và vật liệu tự bịa sai thực tế. Tôi bỏ hẳn hướng đó, viết script Python trích trực tiếp đường vector nét tường từ file PDF đưa vào Blender, nên tỷ lệ phòng khớp với bản vẽ.'
            },
            {
              title: 'Chọn vật liệu và hướng nắng bám sát căn hộ thật',
              desc: 'Đá travertine, sàn gỗ óc chó lát xương cá và hệ tủ xám be được chọn theo bảng vật liệu nhà mẫu của dòng dự án cùng chủ đầu tư. Nguồn sáng đặt ở góc nắng chiều vì hai mặt thoáng của căn A.09.03 mở về hướng Tây Nam và Tây Bắc.'
            },
            {
              title: 'Tách lớp đồ họa chữ sang Remotion để kiểm soát độ sắc nét',
              desc: 'Thay vì in chữ thẳng vào khung hình 3D, tôi xuất chuỗi hình từ Blender rồi làm chuyển động chữ Montserrat cho diện tích tim tường, diện tích thông thủy, la bàn hướng nhìn và lớp âm thanh CC0 bên trong Remotion.'
            }
          ]
        },
        {
          heading: 'Các khung hình chuyển tiếp',
          wide: true,
          gallery: [
            { title: 'Bốn mốc thị giác trong 15 giây', images: [['media/ttg/floorplan.jpg', 'Mặt bằng tầng 9–18, tháp A'], ['media/ttg/unit-plan.jpg', 'Tách mặt bằng căn góc A.09.03'], ['media/ttg/unit-3d.jpg', 'Chuyển tiếp từ nét vẽ 2D lên khối nội thất 3D'], ['media/ttg/poster.jpg', 'Khung kết: ánh sáng chiều, diện tích và hướng nhìn']] }
          ]
        },
        {
          heading: 'Thông số bản nộp',
          metrics: [
            { num: '15 giây', label: 'khớp đúng giới hạn thời lượng tối đa của đề bài.' },
            { num: '119,3 m²', label: 'diện tích tim tường và 111,5 m² thông thủy hiển thị chuẩn theo bản vẽ.' },
            { num: 'Từ PDF', label: 'hệ tường 3D dựng từ tọa độ nét vẽ của bản vẽ gốc, không dùng khối do AI sinh.' }
          ]
        }
      ]
    },
    vslv: {
      kicker: 'UX/UI và trợ năng · App học tập',
      title: 'VSLV, app học ngôn ngữ ký hiệu Việt Nam',
      subtitle: 'Thiết kế luồng tự luyện ký hiệu có phản hồi tức thì qua camera và tự code ứng dụng chạy hoàn toàn ngay trên trình duyệt.',
      year: '2026',
      role: 'Trưởng nhóm 3 người: ý tưởng, thiết kế UX/UI và dựng app',
      scope: 'Nghiên cứu người học, thiết kế luồng & trợ năng, design system Figma, code Next.js & AI trên trình duyệt',
      tools: 'Figma · Next.js 14 · MediaPipe · TensorFlow.js · Capacitor',
      cover: 'media/vslv-flow.jpg',
      liveUrl: 'https://quang507.github.io/VSL/',
      liveLabel: 'Mở app trên web ↗',
      repoUrl: 'https://github.com/quang507/VSL',
      figmaUrl: 'https://www.figma.com/design/1MxaKSyYEyPMvSVKUTJ3IZ/?node-id=2-4',
      sections: [
        {
          heading: 'Người học là ai và họ vướng ở đâu',
          lead: 'Người tìm học ngôn ngữ ký hiệu phần lớn là cha mẹ, bạn bè hoặc đồng nghiệp của người khiếm thính. Tài liệu hiện có chủ yếu là các kho video quay sẵn: người học xem xong bắt chước theo trước gương nhưng không ai sửa cho biết bàn tay mình đang đặt sai góc hay sai nhịp chuyển động. Ngôn ngữ ký hiệu ở Việt Nam lại chia phương ngữ Hà Nội, Hải Phòng và TP.HCM với cấu trúc câu khác hẳn thứ tự từ tiếng Việt.',
          callout: 'Rào cản tâm lý lớn nhất khi làm ứng dụng học qua webcam là quyền riêng tư: nhiều người ngại bật camera nếu nghĩ hình ảnh khuôn mặt và phòng riêng của họ bị gửi về máy chủ.'
        },
        {
          heading: 'Luồng một buổi học 5 phút',
          flow: [
            { step: '01 · THIẾT LẬP', title: 'Chọn phương ngữ vùng', desc: 'Chọn bộ ký hiệu TP.HCM, Hà Nội, Hải Phòng hoặc toàn quốc và quỹ thời gian 5-10 phút.' },
            { step: '02 · QUAN SÁT', title: 'Xem mẫu đa góc & tua chậm', desc: 'Xem video mẫu ở 3 góc quay, hỗ trợ giảm tốc độ để nhìn rõ khớp ngón tay.' },
            { step: '03 · THỰC HÀNH', title: 'Khớp bóng mờ trước camera', desc: 'Đặt tay theo khung bóng mờ dẫn hướng, thanh độ khớp cập nhật theo thời gian thực (từ 80% là đạt).' },
            { step: '04 · SỬA LỖI', title: 'Chỉ mũi tên đúng khớp lệch', desc: 'Báo cụ thể ngón hoặc hướng tay cần chỉnh; quá 3 lần chưa đạt thì cất vào mục ôn tập để không gây nản.' }
          ]
        },
        {
          heading: 'Các quyết định thiết kế và phản hồi không cần âm thanh',
          swatches: [
            { color: '#16A34A', name: 'Khớp ≥ 80% (Đạt)', hex: '#16A34A', role: 'Viền xanh + dấu kiểm + nhãn chữ + rung 1 nhịp' },
            { color: '#D97706', name: 'Lệch góc khớp tay', hex: '#D97706', role: 'Mũi tên vàng chỉ đúng ngón lệch + gợi ý sửa' },
            { color: '#64748B', name: 'Chưa thấy bàn tay', hex: '#64748B', role: 'Khung chờ trung tính, tạm dừng chấm để không bắt lỗi oan' },
            { color: '#0F172A', name: 'Nền tương phản cao', hex: '#0F172A', role: 'Đạt chuẩn đọc rõ dưới ánh sáng phòng khi đứng xa camera' }
          ],
          cards: [
            {
              title: 'Trì hoãn xin quyền camera và giữ chế độ học thụ động',
              desc: 'Ứng dụng không đòi quyền camera ngay lúc mới mở. Chỉ khi người học bấm vào bước Luyện tập thì hộp thoại giải thích mới xuất hiện; nếu họ đang ở nơi công cộng và từ chối mở camera, toàn bộ lộ trình từ vựng và từ điển video vẫn học được bình thường.'
            },
            {
              title: 'Phân biệt trạng thái "chưa thấy tay" với "làm sai ký hiệu"',
              desc: 'Khi người học hạ tay xuống nghỉ hoặc bước ra khỏi khung hình, hệ thống tạm dừng chấm thay vì báo đỏ liên tục. Cách xử lý trường hợp biên này giữ cho người mới không bị cảm giác máy bắt lỗi oan.'
            },
            {
              title: 'Phản hồi đa kênh không phụ thuộc vào âm thanh',
              desc: 'Vì người dùng có cả người khiếm thính lẫn người nghe bình thường, mọi trạng thái Đạt, Chưa khớp hay Cần chỉnh góc tay đều kết hợp đồng thời màu sắc, biểu tượng hình học, nhãn chữ ngắn và nhịp rung điện thoại để người khiếm thính và người mù màu đều nhận biết rõ.'
            },
            {
              title: 'Chạy mô hình nhận diện ngay trên máy khách để bảo vệ riêng tư',
              desc: 'Tôi tích hợp MediaPipe WASM bắt 21 điểm khớp bàn tay trên chuỗi 30 khung hình và chạy bộ phân loại TensorFlow.js ngay trong trình duyệt. Không một khung hình video nào của người học rời khỏi thiết bị.'
            }
          ]
        },
        {
          heading: 'Hệ thống màn hình và luồng thiết kế',
          wide: true,
          gallery: [
            { title: 'Thiết kế giao diện trên Figma và bản chạy thực tế', images: [['media/vslv-cover.jpg', 'Tổng quan giao diện ứng dụng VSLV'], ['media/vslv-flow.jpg', 'Sơ đồ luồng màn hình học và luyện ký hiệu qua camera']] }
          ]
        },
        {
          heading: 'Phạm vi sản phẩm đã hoàn thiện',
          metrics: [
            { num: '3 luồng chính', label: 'thiết lập phương ngữ, học và chấm điểm qua camera, tra cứu từ điển ký hiệu.' },
            { num: '10 màn hình', label: 'đang chạy trực tiếp trên web và đóng gói sang iOS/Android qua Capacitor.' },
            { num: '0 khung hình', label: 'gửi lên máy chủ, toàn bộ 21 điểm khớp tay xử lý cục bộ trên trình duyệt.' }
          ]
        }
      ]
    },
    tiles: {
      kicker: 'Thiết kế sản phẩm · Chế bản in UV',
      title: 'Tranh gạch 3D cho Piramic Saigon và Đức Phát',
      subtitle: 'Bảy năm phát triển thư viện hơn 200 mẫu tranh gạch khổ lớn, kiểm soát màu in UV và đóng gói catalogue mở rộng đại lý cho nhà máy.',
      year: '2017 – 2024',
      role: 'Thiết kế mẫu và chế bản in',
      scope: 'Sáng tác mẫu tranh gạch độc quyền, chế bản khổ lớn, cân chỉnh ICC profile máy UV/lò nung, làm bộ công cụ bán hàng cho đại lý',
      tools: 'Photoshop · Illustrator · Quản lý màu ICC · Máy in UV phẳng',
      cover: 'media/social-2.jpg',
      sections: [
        {
          heading: 'Bối cảnh công việc tại hai nhà máy (2017 – 2024)',
          lead: 'Trong 7 năm làm việc tại Đức Phát và Piramic Saigon, nhiệm vụ của tôi nằm ở điểm giao giữa mỹ thuật ứng dụng và kỹ thuật sản xuất của xưởng: vừa vẽ ra các bộ mẫu tranh gạch đủ khác biệt để đại lý vật liệu xây dựng chọn nhập thay vì hàng đại trà chép trên mạng, vừa đảm bảo khi đưa file xuống máy in UV phẳng và lò nung men thì cả lô gạch ra đúng màu như bản duyệt.'
        },
        {
          heading: 'Ba dòng sản phẩm chủ lực tôi thiết kế',
          cards: [
            {
              title: 'Tranh gạch 3D và giả ngọc ốp vách',
              desc: 'Dòng tranh điểm nhấn cho phòng khách biệt thự và nhà phố, tập trung vào độ sâu khối điêu khắc giả ngọc, hoa điểu và các chủ đề phong thủy Á Đông.'
            },
            {
              title: 'Thảm gạch vô cực cho đại sảnh',
              desc: 'Hệ hoa văn đối xứng tân cổ điển trải rộng nhiều mét vuông cho sảnh khách sạn, chiếu nghỉ cầu thang và phòng khánh tiết.'
            },
            {
              title: 'Gạch họa tiết ngoại thất & sân vườn',
              desc: 'Các mẫu gạch lát sân diện tích lớn chịu nắng mưa, thiết kế nhịp lặp họa tiết để khi ghép hàng trăm viên ngoài thực địa không bị lộ vết nối.'
            }
          ]
        },
        {
          heading: 'Chế bản khổ lớn và giữ màu khi in',
          steps: [
            {
              title: 'Xử lý file gốc hàng chục GB và trừ hao đường ron ghép gạch',
              desc: 'Một bức tranh tường ghép từ hàng chục viên gạch 80×80 cm đòi hỏi mật độ điểm ảnh cao để chủ nhà đứng sát gần vẫn thấy nét cọ sắc. Khi bình file cắt ra từng viên, tôi phải tính trước độ hụt của khe ron thi công để các đường vòm và khuôn mặt không bị gãy khúc.'
            },
            {
              title: 'Tách kênh mực trắng lót và lớp dầu bóng tạo độ nổi',
              desc: 'Khác với in giấy thông thường, file đưa xuống máy in UV công nghiệp được tôi tách riêng lớp lót trắng, lớp màu CMYK và lớp phủ bóng cục bộ theo từng chi tiết cánh hoa, gân đá để bề mặt gạch bắt sáng có chiều sâu thật.'
            },
            {
              title: 'Dựng ICC profile riêng cho từng đời máy in và từng mẻ men',
              desc: 'Mực UV và men nung qua nhiệt biến đổi màu rất mạnh, đặc biệt ở các dải màu da người, vàng kim và xanh ngọc. Tôi đo và lập hồ sơ màu ICC riêng cho từng cấu hình máy tại xưởng để giảm tỷ lệ in hỏng phải hủy cả lô phôi gạch.'
            },
            {
              title: 'Đóng gói catalogue theo không gian ở để đại lý dễ chốt khách',
              desc: 'Nhân viên cửa hàng vật liệu ở tỉnh thường không có chuyên môn thiết kế nội thất. Tôi biên tập lại toàn bộ thư viện mẫu thành cuốn catalogue chia sẵn theo phòng khách, sảnh, cầu thang, phòng thờ và hỗ trợ ghép trực tiếp mẫu gạch lên ảnh chụp nhà thô của khách mua lẻ, giúp hai nhà máy mở rộng mạng lưới đại lý phân phối.'
            }
          ]
        },
        {
          heading: 'Hình ảnh công trình sau thi công',
          wide: true,
          gallery: [
            { title: 'Tranh gạch ốp vách nội thất và gạch họa tiết lát sân biệt thự', images: [['media/social-2.jpg', 'Tranh gạch 3D giả ngọc ốp tường phòng khách sau hoàn thiện'], ['media/social-1.jpg', 'Gạch họa tiết lát toàn bộ khoảng sân lớn biệt thự']] }
          ]
        },
        {
          heading: 'Quy mô sản xuất thực tế',
          metrics: [
            { num: '200+ mẫu', label: 'tranh gạch 3D, giả ngọc và thảm gạch sảnh thiết kế riêng cho nhà máy.' },
            { num: '7 năm', label: 'trực tiếp làm chế bản, cân màu máy in UV phẳng và theo dõi thành phẩm lò nung.' },
            { num: '80×80 cm', label: 'khổ từng viên phôi ghép lên mảng tường hàng chục viên vẫn khớp nét.' }
          ]
        }
      ]
    }
  };

  let csOpener = null;
  let csActiveKey = null;

  function ensureCaseStudyModal() {
    let modal = document.getElementById('csModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'csModal';
    modal.className = 'cs-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Case study');
    modal.innerHTML = `
      <div class="cs-sheet" id="csSheet">
        <div class="cs-topbar">
          <span class="cs-topbar-tag" id="csTopTag">Case study</span>
          <button type="button" class="cs-close-btn" id="csCloseBtn">Đóng ✕</button>
        </div>
        <div id="csContentMount"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCaseStudy();
    });
    modal.querySelector('#csCloseBtn').addEventListener('click', () => closeCaseStudy());

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') {
        const zoom = document.getElementById('csZoom');
        if (zoom && zoom.classList.contains('open')) return;
        e.preventDefault();
        closeCaseStudy();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = modal.querySelectorAll(
          'button:not([disabled]), a[href], video[controls], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    return modal;
  }

  // Phóng to ảnh trong thư viện của case study
  function ensureZoom() {
    let z = document.getElementById('csZoom');
    if (z) return z;
    z = document.createElement('div');
    z.id = 'csZoom';
    z.className = 'cs-zoom';
    z.setAttribute('role', 'dialog');
    z.setAttribute('aria-modal', 'true');
    z.setAttribute('aria-label', 'Ảnh phóng to, bấm để đóng');
    z.tabIndex = -1;
    z.innerHTML = '<img alt="">';
    document.body.appendChild(z);
    z.addEventListener('click', closeZoom);
    document.addEventListener('keydown', (e) => {
      if (z.classList.contains('open') && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeZoom();
      }
    }, true);
    return z;
  }
  let zoomOpener = null;
  function openZoom(img) {
    const z = ensureZoom();
    zoomOpener = img;
    z.querySelector('img').src = img.src;
    z.querySelector('img').alt = img.alt;
    z.classList.add('open');
    z.focus();
  }
  function closeZoom() {
    const z = document.getElementById('csZoom');
    if (!z) return;
    z.classList.remove('open');
    if (zoomOpener) zoomOpener.focus();
    zoomOpener = null;
  }
  document.addEventListener('click', (e) => {
    const img = e.target.closest && e.target.closest('.cs-gal-row img');
    if (img) openZoom(img);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const img = e.target.closest && e.target.closest('.cs-gal-row img');
    if (!img) return;
    e.preventDefault();
    openZoom(img);
  });

  function renderCaseStudySection(sec, idx) {
    const indexLabel = String(idx + 1).padStart(2, '0');

    if (sec.wide && sec.gallery) {
      const galBlocks = sec.gallery.map((g) => `
        <div class="cs-gal">
          <div class="cs-gal-title">${g.title}</div>
          <div class="cs-gal-row">
            ${g.images.map((im) => `<img src="${im[0]}" alt="${im[1]}" title="${im[1]}" loading="lazy" tabindex="0" role="button" aria-label="Xem lớn: ${im[1]}">`).join('')}
          </div>
        </div>
      `).join('');
      return `
        <div class="cs-section cs-wide">
          <div class="cs-wide-head">
            <div class="cs-sec-index">${indexLabel}</div>
            <h3 class="cs-sec-heading">${sec.heading}</h3>
            <span class="cs-wide-hint">Bấm vào ảnh để xem lớn</span>
          </div>
          ${galBlocks}
        </div>
      `;
    }

    const parts = [];
    if (sec.lead) {
      parts.push(`<p>${sec.lead}</p>`);
    }
    if (sec.callout) {
      parts.push(`<div class="cs-callout">${sec.callout}</div>`);
    }
    if (sec.flow && sec.flow.length) {
      const flowClass = sec.flow.length === 3 ? 'cs-flow-steps is-3step' : 'cs-flow-steps';
      const flowItems = sec.flow.map((f) => `
        <div class="cs-flow-step">
          <div class="cs-flow-step-num">${f.step}</div>
          <div class="cs-flow-step-title">${f.title}</div>
          <div class="cs-flow-step-desc">${f.desc}</div>
        </div>
      `).join('');
      parts.push(`<div class="${flowClass}">${flowItems}</div>`);
    }
    if (sec.ia && sec.ia.items && sec.ia.items.length) {
      const pills = sec.ia.items.map((it) => `<span class="cs-ia-pill">${it}</span>`).join('');
      parts.push(`
        <div class="cs-ia-block">
          <div class="cs-ia-label">${sec.ia.label}</div>
          <div class="cs-ia-pills">${pills}</div>
        </div>
      `);
    }
    if (sec.swatches && sec.swatches.length) {
      const swItems = sec.swatches.map((sw) => `
        <div class="cs-swatch-card">
          <div class="cs-swatch-color" style="background: ${sw.color};"></div>
          <div class="cs-swatch-meta">
            <div class="cs-swatch-name">${sw.name}</div>
            <div class="cs-swatch-hex">${sw.hex}</div>
            <div class="cs-swatch-role">${sw.role}</div>
          </div>
        </div>
      `).join('');
      parts.push(`<div class="cs-swatches-grid">${swItems}</div>`);
    }
    if (sec.compare) {
      const bList = (sec.compare.beforeItems || []).map((li) => `<li>${li}</li>`).join('');
      const aList = (sec.compare.afterItems || []).map((li) => `<li>${li}</li>`).join('');
      parts.push(`
        <div class="cs-compare-grid">
          <div class="cs-compare-col is-before">
            <span class="cs-compare-badge">${sec.compare.beforeLabel || 'Trước'}</span>
            <ul class="cs-compare-list">${bList}</ul>
          </div>
          <div class="cs-compare-col is-after">
            <span class="cs-compare-badge">${sec.compare.afterLabel || 'Sau'}</span>
            <ul class="cs-compare-list">${aList}</ul>
          </div>
        </div>
      `);
    }
    if (sec.cards && sec.cards.length) {
      const colsClass = sec.cards.length === 3 ? 'cs-cards-2col is-3col' : 'cs-cards-2col';
      const cardItems = sec.cards.map((c) => `
        <div class="cs-mini-card">
          <h4>${c.title}</h4>
          <p>${c.desc}</p>
        </div>
      `).join('');
      parts.push(`<div class="${colsClass}">${cardItems}</div>`);
    }
    if (sec.steps && sec.steps.length) {
      const stepItems = sec.steps.map((s) => `
        <li>
          <div>
            <h4>${s.title}</h4>
            <p>${s.desc}</p>
          </div>
        </li>
      `).join('');
      parts.push(`<ol class="cs-steps">${stepItems}</ol>`);
    }
    if (sec.metrics && sec.metrics.length) {
      const metricItems = sec.metrics.map((m) => `
        <div class="cs-metric-box">
          <div class="cs-metric-num">${m.num}</div>
          <div class="cs-metric-label">${m.label}</div>
        </div>
      `).join('');
      parts.push(`<div class="cs-metrics-grid">${metricItems}</div>`);
    }

    return `
      <div class="cs-section">
        <div>
          <div class="cs-sec-index">${indexLabel}</div>
          <h3 class="cs-sec-heading">${sec.heading}</h3>
        </div>
        <div class="cs-sec-content">
          ${parts.join('')}
        </div>
      </div>
    `;
  }

  window.openCaseStudy = function (key, fromHistory) {
    const data = CASE_STUDIES[key];
    if (!data) return;

    if (!document.getElementById('csModal')?.classList.contains('open')) {
      csOpener = document.activeElement;
    }
    csActiveKey = key;

    const modal = ensureCaseStudyModal();
    const mount = modal.querySelector('#csContentMount');
    const topTag = modal.querySelector('#csTopTag');
    if (topTag) topTag.textContent = data.title;

    const sectionsHtml = (data.sections || []).map((sec, idx) => renderCaseStudySection(sec, idx)).join('');

    const linksHtml = [
      data.liveUrl ? `<a href="${data.liveUrl}" target="_blank" rel="noopener" class="pricing-btn" style="background:#000; color:#FAFAFA; padding: 12px 24px; font-size: 14px;">${data.liveLabel}</a>` : '',
      data.repoUrl ? `<a href="${data.repoUrl}" target="_blank" rel="noopener" class="pricing-btn" style="background:#FAFAFA; color:#000; border: 1px solid #000; padding: 12px 24px; font-size: 14px;">Mã nguồn trên GitHub ↗</a>` : '',
      data.figmaUrl ? `<a href="${data.figmaUrl}" target="_blank" rel="noopener" class="pricing-btn" style="background:#FAFAFA; color:#000; border: 1px solid #000; padding: 12px 24px; font-size: 14px;">File Figma ↗</a>` : ''
    ].filter(Boolean).join('');

    const coverPosStyle = data.coverPos ? ` style="object-position: ${data.coverPos};"` : '';

    mount.innerHTML = `
      <div class="cs-hero">
        <div class="cs-kicker">${data.kicker}</div>
        <h2 class="cs-title">${data.title}</h2>
        <p class="cs-subtitle">${data.subtitle}</p>
        <div class="cs-meta-strip">
          <div>
            <div class="cs-meta-label">THỜI GIAN</div>
            <div class="cs-meta-val">${data.year}</div>
          </div>
          <div>
            <div class="cs-meta-label">VAI TRÒ</div>
            <div class="cs-meta-val">${data.role}</div>
          </div>
          <div>
            <div class="cs-meta-label">PHẠM VI</div>
            <div class="cs-meta-val">${data.scope}</div>
          </div>
          <div>
            <div class="cs-meta-label">CÔNG CỤ</div>
            <div class="cs-meta-val">${data.tools}</div>
          </div>
        </div>
      </div>

      ${data.video ? `
      <div class="cs-cover-wrap is-video">
        <video src="${data.video}" poster="${data.cover}" class="cs-cover-video" controls playsinline preload="metadata"></video>
      </div>` : `
      <div class="cs-cover-wrap">
        <img src="${data.cover}" alt="${data.title}" class="cs-cover-img"${coverPosStyle}>
      </div>`}

      <div class="cs-body">
        ${sectionsHtml}
      </div>

      ${linksHtml ? `<div class="cs-footer-bar"><div style="display: flex; gap: 12px; flex-wrap: wrap;">${linksHtml}</div></div>` : ''}
    `;

    modal.setAttribute('aria-label', 'Case study: ' + data.title.replace(/\\'/g, "'"));
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    modal.scrollTop = 0;

    if (!fromHistory && window.location.hash !== '#case-' + key) {
      history.pushState({ cs: key }, '', '#case-' + key);
    }

    const closeBtn = modal.querySelector('#csCloseBtn');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  };

  window.closeCaseStudy = function (fromHistory) {
    const modal = document.getElementById('csModal');
    if (!modal || !modal.classList.contains('open')) return;
    modal.querySelectorAll('video').forEach((v) => v.pause());
    modal.classList.remove('open');
    document.body.style.overflow = '';
    csActiveKey = null;

    if (!fromHistory && window.location.hash.indexOf('#case-') === 0) {
      history.pushState(null, '', window.location.pathname + window.location.search);
    }

    if (csOpener && typeof csOpener.focus === 'function') {
      csOpener.focus({ preventScroll: true });
    }
    csOpener = null;
  };

  function syncCaseStudyFromHash() {
    const match = window.location.hash.match(/^#case-([a-z0-9]+)$/i);
    if (match && CASE_STUDIES[match[1]]) {
      if (csActiveKey !== match[1]) window.openCaseStudy(match[1], true);
    } else if (document.getElementById('csModal')?.classList.contains('open')) {
      window.closeCaseStudy(true);
    }
  }

  window.addEventListener('popstate', syncCaseStudyFromHash);
  window.addEventListener('hashchange', syncCaseStudyFromHash);
  if (window.location.hash.indexOf('#case-') === 0) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', syncCaseStudyFromHash);
    } else {
      syncCaseStudyFromHash();
    }
  }

})();
