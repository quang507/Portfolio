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
      subtitle: 'Đồ án khóa UX Research & Strategy, đề tài FOMO và mất phương hướng khi học. Làm từ nghiên cứu, persona và luồng tới giao diện hoàn chỉnh trên Figma, kèm một bản demo chạy được.',
      year: '2026',
      role: 'Làm một mình: nghiên cứu, UX/UI, minh họa và bản demo',
      scope: 'Kế hoạch nghiên cứu, 90 mục dữ liệu, affinity map, persona và hành trình, concept, sơ đồ trang, 13 luồng, design system, giao diện hi-fi, bản demo',
      tools: 'Figma · FigJam · Expo (React Native) · Google Flow',
      cover: 'media/hygge/cover.jpg',
      liveUrl: 'https://hygge-demo.vercel.app/?demo',
      liveLabel: 'Mở bản demo ↗',
      sections: [
        {
          heading: 'Nghiên cứu khi không phỏng vấn được người thật',
          lead: 'Đề bài là FOMO và Purpose Paralysis ở người tự học. Tôi không phỏng vấn được người thật, nên gom 90 mục từ nguồn công khai: 15 nghiên cứu, 40 review trên App Store của 7 app tập trung và 35 câu trên diễn đàn. Tôi đặt luật đọc trước khi gom: một mẫu hành vi chỉ tính là mạnh khi có từ 5 người kể độc lập ở ít nhất 2 loại nguồn, và một bài nhiều upvote vẫn chỉ là một người. Từ 90 mục tôi gom được 10 nhóm, trong đó 5 nhóm mạnh.',
          callout: 'Tin hành vi hơn lời nói: có người viết “em không so sánh đâu”, rồi kể đã ẩn bài của vài người bạn. Phần phỏng vấn giả lập của khóa tôi chỉ dùng để luyện cách đọc như vậy, không tính vào số người và không dựng persona từ đó.'
        },
        {
          heading: 'Sáu insight và cách hygge trả lời',
          cards: [
            { title: 'Ý chí thua tầm tay', desc: 'Bằng chứng mạnh: 10 và 9 người kể ở hai nhóm, kèm 3 nghiên cứu. Người học biết điện thoại làm mất giờ nhưng vẫn để nó cạnh laptop. Thứ giúp được là một khoảng dừng trước lúc mở app, và khoảng dừng tắt quá dễ thì chính họ sẽ tắt. Trong hygge: app bị chặn khi đồng hồ chạy, muốn dừng thì thở 5 giây.' },
            { title: 'Khó nhất là phút đầu tiên', desc: 'Bằng chứng mạnh: 7 người kể. Họ đứng yên ở lúc bắt đầu, không phải giữa chừng. Một việc nhỏ, có giờ rõ, lỡ thì không bị phạt giúp họ nhích được. Trong hygge: một nút FOCUS 25 phút, ô việc hôm nay để trống được.' },
            { title: 'Không thấy để làm gì thì không chọn được việc', desc: 'Bằng chứng mạnh nhưng mỏng: 5 người kể, chỉ ở diễn đàn. Khi việc hôm nay không nối với điều mình muốn, việc nào cũng thấy vô nghĩa. Trong hygge: La bàn giữ một dòng “để làm gì” do người dùng tự viết, hiện mờ phía trên việc hôm nay.' },
            { title: 'Muốn có người cùng ngồi, không muốn bị so', desc: 'Bằng chứng mạnh: 8 người kể, 3 nghiên cứu. Biết có người khác cũng đang làm giúp giữ động lực, còn bảng xếp hạng thì nhiều người muốn tắt. Trong hygge: bạn bè ở quán cà phê là nhân vật không tên, không số phút.' },
            { title: 'Tự hào khi thấy số của mình, nhưng số thôi chưa đủ', desc: 'Bằng chứng vừa: 6 người kể, chỉ ở review. Review khen việc xem lại số phút; một nghiên cứu năm 2023 lại cho thấy chỉ xem số thì không bớt dùng điện thoại. Tôi giữ lại cả hai. Trong hygge: mỗi lượt để lại một dòng tự viết trên Tường, đi kèm số phút của tuần.' },
            { title: 'App tập trung mà tự làm phiền thì bị xoá', desc: 'Bằng chứng vừa: 11 người kể, chỉ ở review. Quảng cáo, mời mua xu, nhiều bước và hoạt ảnh thưởng biến chính công cụ thành thứ gây xao nhãng. Trong hygge: không quảng cáo, không xu, không chuỗi ngày, mở app là vào phòng.' }
          ]
        },
        {
          heading: 'Lấy gì và tránh gì từ 9 sản phẩm',
          compare: {
            beforeLabel: 'Tránh',
            beforeItems: ['Xếp hạng giờ học giữa người dùng.', 'Thu phí ngay ở lối vào.', 'Màn chặn bắt bấm qua mỗi lần mở app.', 'Xu và hoạt ảnh thưởng.'],
            afterLabel: 'Lấy',
            afterItems: ['Cho người dùng thấy con số của chính mình (one sec).', 'Cảm giác có người ngồi cùng (YPT, video study with me).', 'Lịch chặn tự chạy (Opal).']
          }
        },
        {
          heading: 'Những chỗ chưa chắc',
          cards: [
            { title: 'Vế FOMO còn yếu', desc: 'Nhóm “so mình với người khác sau khi lướt” chỉ có 3 người kể, nên tôi không dựng tính năng nào trên nó.' },
            { title: 'Chưa có dữ liệu về nhạc lofi', desc: 'Nhạc và tiếng nền là lõi của căn phòng nhưng chưa có bằng chứng. Trong file tôi ghi rõ phần này là giả định.' },
            { title: 'Mốc 60 phút là số tôi tự đặt', desc: 'Một món đồ cho mỗi 60 phút tập trung cần chỉnh lại sau khi test với người dùng thật.' }
          ]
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
            items: ['Tóm tắt nghiên cứu', 'Persona và hành trình', 'Concept', 'Sơ đồ trang', '13 luồng người dùng', 'Design system', 'Giao diện hi-fi và prototype']
          }
        },
        {
          heading: 'Hai quyết định về cách vào app',
          cards: [
            { title: 'Không hỏi gì trước khi vào phòng', desc: 'Mỗi quyền chỉ được hỏi khi lợi ích đã rõ: chặn app ở lần bấm FOCUS đầu tiên, thông báo ở lần nghỉ đầu tiên, tài khoản khi đã có thứ đáng giữ. Bước nào cũng bỏ qua được.' },
            { title: 'Căn phòng là bảng điều khiển', desc: 'Chạm cửa sổ để đổi mưa, tuyết hay gió; chạm lò sưởi để chỉnh lửa; chạm máy hát để chọn nhạc. Không có bảng cài đặt âm thanh riêng.' }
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
          heading: 'Chấm thay cho test người dùng',
          lead: 'Không test được với người thật, tôi dùng cognitive walkthrough và thang PURE trên 8 việc chính của app (34 bước). Mỗi vòng do AI chấm độc lập, không được xem điểm vòng trước. Sau mỗi vòng tôi tìm gốc lỗi ở luật hoặc component, sửa từ đó rồi chấm lại. Số dưới đây là của bản giữa tháng 11, chưa phải bản hiện tại.',
          metrics: [
            { num: '10 vòng', label: 'chấm rồi sửa trong tháng 11.' },
            { num: '4 → 0', label: 'việc bị chấm đỏ, tức chỗ người dùng dễ bỏ cuộc.' },
            { num: '60 → 43', label: 'tổng điểm PURE. Điểm thấp hơn nghĩa là ít tốn công hơn.' }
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
            { num: '91 bài lofi', label: 'chia 6 kiểu nhạc trong bản demo.' },
            { num: '13 luồng', label: 'có prototype chạy được trên Figma, từ mở app tới chia sẻ tuần.' },
            { num: 'Hơn 180', label: 'bài kiểm tự động cho các luật của app trong mã nguồn bản demo. Chưa test với người dùng thật.' }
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
          lead: 'Nhã Đạt bán nhà phố compound 50 căn ở Quận 8 và biệt thự ven sông. Tôi gắn Microsoft Clarity và GA4 lên bản landing page đầu tiên để xem khách dừng ở đâu.',
          callout: 'Trên điện thoại, phần lớn người xem dừng cuộn ở đoạn chữ giới thiệu đầu trang, chưa tới mặt bằng tầng và nút đặt lịch ở cuối.',
          cards: [
            { title: 'Ảnh 3D không đủ tin', desc: 'Người mua nhà giá trị lớn dè chừng ảnh phối cảnh. Ảnh render bóng bẩy làm không gian trông giả.' },
            { title: 'Thông tin cần nằm quá sâu', desc: 'Khách vào từ quảng cáo muốn thấy nhà thật, diện tích và hướng nhà, nhưng phải cuộn qua một đoạn chữ dài.' },
            { title: 'Form hỏi quá nhiều', desc: 'Khách mới chỉ muốn hẹn ngày xem nhà mẫu mà form đã hỏi nhiều thông tin cá nhân.' },
            { title: 'Sale tìm ảnh lâu', desc: 'Kho tư liệu có hơn 10.000 file ảnh theo từng đợt thi công. Khách hỏi một góc phòng là sale phải mở từng thư mục.' }
          ]
        },
        {
          heading: 'Trước và sau khi đọc heatmap',
          compare: {
            beforeLabel: 'Bản đầu tiên',
            beforeItems: ['Mở đầu bằng phối cảnh 3D và một đoạn giới thiệu dài.', 'Form đăng ký ở cuối trang, nhiều ô.', 'Sale tìm ảnh bằng tay trong hơn 10.000 file.'],
            afterLabel: 'Bản sửa theo heatmap',
            afterItems: ['Ảnh chụp HDR căn mẫu thật nằm ngay màn hình đầu, giữ được nắng và cảnh ngoài cửa sổ.', 'Bỏ đoạn mở đầu dài. Mặt bằng, tiện ích và tiến độ gom thành thẻ lướt nhanh; tiêu đề sửa theo từ khóa trong Search Console.', 'Form đặt lịch còn 2 ô (tên, số điện thoại), thanh đặt lịch ghim ở mép màn hình. Viết thêm công cụ Tìm Hình Quang để sale tìm ảnh bằng mô tả.']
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
            { num: '2 ô nhập', label: 'trên form đặt lịch xem nhà mẫu.' },
            { num: '< 2 giây', label: 'để tìm đúng ảnh cần gửi khách trong kho hơn 10.000 file.' },
            { num: '50 căn', label: 'dùng chung một bộ ảnh thật từ web tới ấn phẩm.' }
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
          lead: 'Khách của xưởng GÓI phần lớn là chủ thương hiệu đồ ăn, mỹ phẩm, quà Tết quy mô nhỏ. Họ hiểu món hàng của mình nhưng không rành giấy và kiểu hộp. Phía xưởng thì nhân viên tính giá bằng Excel cho từng tin nhắn.',
          cards: [
            { title: 'Quá nhiều thuật ngữ nhà in', desc: '“Ivory 350gsm cán màng mờ” hay “hộp âm dương” không giúp khách hình dung hộp cầm trên tay ra sao.' },
            { title: 'Không biết bắt đầu từ đâu', desc: 'Khách mới chưa có kích thước hộp, khách in lại thì đã có quy cách. Một form kỹ thuật chung làm nhóm khách mới bỏ cuộc.' },
            { title: 'Sợ số lượng tối thiểu lớn', desc: 'Nhiều xưởng không ghi giá và mức nhận in tối thiểu, nên chủ shop nhỏ ngại hỏi.' },
            { title: 'Chờ báo giá lâu', desc: 'Giá hộp phụ thuộc kích thước, cách xếp trên tờ in và công gia công. Tính tay thì chậm và dễ lệch giữa các ca.' }
          ]
        },
        {
          heading: 'Luồng đặt hàng trên 11 trang',
          lead: 'Tôi tách hai lối đi: khách chưa biết mình cần gì thì chọn theo món bán, khách đã có quy cách thì nhắn thẳng cho bot.',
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
          lead: 'Màu lấy từ dải kiểm màu CMYK và nhũ vàng ép kim trên tờ in offset. Chữ Lora cho tiêu đề, Inter cho nội dung, JetBrains Mono cho kích thước và đơn giá. Tôi viết thêm một script xuất CSS từ file Figma để bản web khớp với thiết kế.',
          swatches: [
            { color: '#121212', name: 'Ink Strong (K)', hex: '#121212', role: 'Mực đen chủ đạo, chữ chính & nút hành động' },
            { color: '#A67C2E', name: 'Gold Foil', hex: '#A67C2E', role: 'Nhấn chi tiết nhũ ép kim & dòng hộp cao cấp' },
            { color: '#F7F7F7', name: 'Paper Light', hex: '#F7F7F7', role: 'Nền giấy sáng làm nổi ảnh chụp vật liệu hộp' },
            { color: 'linear-gradient(90deg, #00A0E9 0 33%, #E4007F 33% 66%, #FFF100 66% 100%)', name: 'Dải kiểm màu CMY', hex: '#00A0E9 · #E4007F · #FFF100', role: 'Dấu nhận diện ngành in ở thanh đầu thẻ' }
          ],
          compare: {
            beforeLabel: 'Cách đặt hộp thường gặp',
            beforeItems: ['Khách phải tự khai định lượng giấy, loại sóng và kiểu cán màng dù chưa cầm mẫu giấy bao giờ.', 'Không ghi giá và mức in tối thiểu, hỏi xong mới biết vượt ngân sách.', 'Nhân viên tính tay từng kích thước hộp, trả lời chậm.'],
            afterLabel: 'Trên web GÓI',
            afterItems: ['Chọn bằng ảnh chụp cận gân giấy, vết ép kim và món đồ thật đựng bên trong.', 'Ba gói “Set 100” nằm ngay đầu trang bảng giá, đặt thử được từ 100 hộp.', 'Bot đọc tin nhắn tự do, tự tính khổ giấy và trả giá theo mốc số lượng (đã thử trên 1.400 đơn mẫu).']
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
          heading: 'Quy mô',
          metrics: [
            { num: '11 trang', label: 'từ trang chủ, mẫu hộp, bảng giá Set 100, quy trình tới trang quản trị.' },
            { num: '1.400 đơn', label: 'mẫu dùng để thử cách tính khổ giấy của bot.' },
            { num: 'Vài giây', label: 'để khách nhận báo giá sơ bộ ngay trên khung chat.' }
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
          lead: 'Người tìm nhà thường mở cùng lúc nhiều trang rao vặt. Một căn nhà được 5, 6 môi giới đăng lại với tiêu đề, diện tích và giá khác nhau, còn danh sách dạng thẻ thì không cho biết căn đó nằm đâu so với giá quanh khu.',
          cards: [
            { title: 'Tin trùng làm nhiễu kết quả', desc: 'Lướt hàng chục thẻ tin nhưng thật ra chỉ là vài căn được đăng lại.' },
            { title: 'Không thấy vị trí', desc: 'Đọc thẻ tin không biết nhà cách đường lớn bao xa, đắt hay rẻ hơn các căn cùng phường.' },
            { title: 'Bộ lọc nhiều tầng trên điện thoại', desc: 'Nhu cầu thật thường là một câu như “nhà gần trường ở Quận 8, dưới 9 tỷ, hẻm ô tô”, mà phải bấm qua nhiều menu.' },
            { title: 'Phải tự tính tiền ở chỗ khác', desc: 'Xem tin xong vẫn phải mở bảng tính để ước tiền trả góp hay so thuê với mua.' }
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
          heading: 'Đặt cách đo từ lúc vẽ luồng',
          cards: [
            { title: 'Đếm ba sự kiện', desc: 'Xem tin, gọi và nhắn Zalo. Mục tiêu đặt ra là từ 6% lượt xem tin có liên hệ; hiện chưa có số thực cho tỉ lệ này.' },
            { title: 'Tin nhắn Zalo luôn có mã căn', desc: 'Nút Zalo chép sẵn câu hỏi kèm mã căn. Khách chỉ cần dán và gửi, người trực tra được ngay mà không phải hỏi lại.' },
            { title: 'Liên hệ không cần cuộn', desc: 'Nút Gọi và Zalo nằm ở thanh đáy, luôn hiện trên màn hình chi tiết tin.' }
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
            { title: 'Lưu tin không cần đăng nhập', desc: 'Bấm Yêu thích là lưu ngay trên máy. Khi người dùng tự đăng nhập, danh sách mới được đồng bộ lên tài khoản.' },
            { title: 'Tách hai luồng liên hệ theo nguồn tin', desc: 'Tin ký gửi cho Radar thì nút Zalo chép sẵn mã căn để người trực tra ngay. Tin gom từ nguồn ngoài thì dẫn về bài gốc.' },
            { title: 'Công cụ tài chính nằm cạnh tin đăng', desc: 'Định giá AI, bản đồ giá theo quận, so thuê với mua và máy tính lãi vay đều dùng dữ liệu đang có trên trang.' },
            { title: 'Gắn cờ tin giá ảo hai lần mỗi ngày', desc: 'Lúc 9 giờ và 15 giờ, hệ thống quét tin mới, dùng Gemini tách giá mỗi m² từ đoạn mô tả, gộp các bài trùng một căn và đánh dấu tin lệch xa mặt bằng khu vực.' }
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
            { num: '14.687 tin', label: 'ở 93 quận huyện ngày 19/12/2026. Kho tin đổi theo ngày vì tin hết hạn bị gỡ; ngày 22/11 là 22.735 tin.' },
            { num: '19.800', label: 'lượt hiển thị trên Google từ 20/8 đến 18/11/2026 (Search Console).' },
            { num: '190', label: 'lượt nhấp từ Google trong cùng kỳ, vị trí trung bình 17,5.' }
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
          lead: 'Tình huống một: buổi tối khách tự tra giá, pháp lý, đường đi trên website khi không có sale trực. Tình huống hai: sale tiếp khách bên sa bàn ở nhà mẫu, cạnh một TV 75 inch đặt dọc.',
          callout: 'Đang tư vấn trước sa bàn mà phải quay lưng cầm chuột tìm slide mặt bằng thì cuộc trò chuyện bị ngắt quãng.'
        },
        {
          heading: 'Ở nhà mẫu: một màn cho khách, một màn cho sale',
          lead: 'TV phải tự chuyển đúng hình theo câu chuyện mà không hiện chữ kỹ thuật cho khách thấy, nên tôi tách thành hai màn hình riêng.',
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
            { title: 'Số liệu lấy từ bảng mã căn', desc: 'Khách hỏi “căn 3” hay “lô 05” thì hệ thống tra thẳng bảng mã căn để trả diện tích, giá và tình trạng bán. Câu hỏi chung chỉ lấy từ tài liệu đã duyệt.' },
            { title: 'Đường đi hỏi Google Maps', desc: 'Mô hình ngôn ngữ hay đoán sai số phút di chuyển, nên câu hỏi về lộ trình tới nhà mẫu được chuyển sang Google Maps để lấy số km và thời gian.' },
            { title: 'Màn của khách sạch, sale điều khiển ở màn phụ', desc: 'Sale thấy TV vừa nghe câu gì, trúng từ khóa nào và có sẵn nút chọn chủ đề chưa chiếu. Không bảng điều khiển nào hiện trên TV của khách.' },
            { title: 'Ghi lại khách để lại số, chạy được khi mạng yếu', desc: 'Khách gõ số điện thoại vào khung chat thì đội kinh doanh nhận thông báo qua Telegram. Ở nhà mẫu, một máy mini-PC chạy trong mạng nội bộ nên slide vẫn đổi khi internet chập chờn.' }
          ]
        },
        {
          heading: 'Thông số',
          metrics: [
            { num: '~14 ms', label: 'để bật slide ở bước khớp từ khóa, đo trên mạng nội bộ nhà mẫu.' },
            { num: '6 giao diện', label: 'khung chat, widget nhúng WordPress, TV nhà mẫu, tab theo dõi, điện thoại điều khiển và trang quản trị.' },
            { num: '3 lớp nhận giọng', label: 'nói tiếng Việt, lớp sau thay khi lớp trước nghẽn.' }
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
          lead: 'Ny\'ah Phú Định là khu nhà phố compound 50 căn ở Quận 8 với ba dòng nhà Fusion, Opus và Cosmo. Thay vì mỗi đợt mở bán làm một kiểu, tôi dựng câu “Sống đẹp hơn chung cư, sinh lời hơn thổ cư” thành một khối chữ gốc rồi đổi tỷ lệ cho từng ấn phẩm, từ tờ gấp cầm tay tới hàng rào tôn ngoài công trường.',
          cards: [
            { title: 'Sale kit mở bằng một con số', desc: 'Trang vị trí chỉ nhấn “18 phút đến Quận 1”. Ba dòng nhà đặt cạnh nhau trên một mặt trang để khách so ngay khi nghe tư vấn.' },
            { title: 'Datasheet phân biệt bằng màu', desc: 'Năm tờ thông số dùng chung một lưới: mặt cắt, diện tích từng phòng, mặt bằng tầng, vị trí lô. Mỗi mẫu nhà một màu nền để sale rút đúng tờ.' },
            { title: 'File in theo kích thước đo tại chỗ', desc: 'Bạt hàng rào, cờ phướn, bảng tên phòng nhà mẫu và khung tranh 77,5 × 155 cm đều được đo ở chỗ lắp trước khi xuất file.' },
            { title: 'Mỗi bài đăng một chi tiết của căn nhà', desc: 'Garage, sân thượng, góc tường bo tròn, khu giặt sấy. Dịp lễ thì đổi hình minh họa nhưng giữ nguyên vị trí logo và chữ.' }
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
          heading: 'Khối lượng',
          metrics: [
            { num: '1 câu định vị', label: 'dùng chung từ tài liệu cầm tay, biển bảng công trường tới fanpage.' },
            { num: '5 tờ datasheet', label: 'cùng một lưới thông số, mỗi mẫu nhà một màu.' },
            { num: '18 tháng', label: 'làm hình ảnh cho fanpage dự án, từ 4/2025 tới 10/2026.' }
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
          lead: 'Đề gửi kèm file PDF mặt bằng tầng 9 đến 18 của tháp A, yêu cầu một video tối đa 15 giây đi từ mặt bằng tầng vào căn A.09.03, có khối 3D, vật liệu, bóng đổ, mã căn và diện tích.',
          callout: 'Email giao đề ghi căn 4 phòng ngủ, còn bản vẽ PDF thể hiện 3 phòng ngủ. Tôi dựng theo bản vẽ và ghi rõ chỗ lệch này trong thư nộp bài.'
        },
        {
          heading: 'Ba đoạn trong 15 giây',
          flow: [
            { step: '00S – 04S', title: 'Định vị trên mặt bằng tầng', desc: 'Mở toàn cảnh mặt bằng tầng 9-18 tháp A và khoanh sáng vị trí căn góc A.09.03.' },
            { step: '04S – 10S', title: 'Mọc tường từ bản vẽ 2D', desc: 'Tách riêng mặt bằng căn, đẩy hệ tường và nội thất mọc thẳng từ nét vẽ 2D lên khối 3D.' },
            { step: '10S – 15S', title: 'Ánh sáng & Thông số chốt', desc: 'Đổ nắng chiều theo đúng hướng Tây Nam - Tây Bắc của căn hộ, hiện mã căn và diện tích.' }
          ]
        },
        {
          heading: 'Lựa chọn khi dựng',
          cards: [
            { title: 'Bỏ khối 3D do AI sinh, lấy nét tường từ PDF', desc: 'Mấy bản nháp đầu tôi thử công cụ AI dựng khối nhanh, nhưng vách bị xô lệch và vật liệu sai thực tế. Tôi viết script Python lấy đường nét tường từ file PDF đưa vào Blender, nên tỷ lệ phòng khớp với bản vẽ.' },
            { title: 'Vật liệu và hướng nắng theo căn hộ thật', desc: 'Đá travertine, sàn gỗ óc chó lát xương cá và tủ xám be chọn theo nhà mẫu của dự án cùng chủ đầu tư. Nắng đặt ở buổi chiều vì hai mặt thoáng của căn mở về Tây Nam và Tây Bắc.' },
            { title: 'Chữ làm riêng trong Remotion', desc: 'Tôi xuất chuỗi hình từ Blender rồi làm chữ Montserrat, diện tích, la bàn hướng nhìn và âm thanh trong Remotion. Chữ nét hơn và sửa được mà không phải render lại 3D.' }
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
          heading: 'Bản nộp',
          metrics: [
            { num: '15 giây', label: 'đúng giới hạn của đề bài.' },
            { num: '119,3 m²', label: 'tim tường và 111,5 m² thông thủy, ghi theo bản vẽ.' },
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
          lead: 'Ý tưởng làm app này là của tôi, và tôi dẫn nhóm 3 người từ lúc chọn đề tới bản chạy được. Người tìm học ngôn ngữ ký hiệu phần lớn là cha mẹ, bạn bè hoặc đồng nghiệp của người khiếm thính. Tài liệu hiện có chủ yếu là video quay sẵn: xem xong tập theo trước gương, không ai cho biết tay mình sai góc hay sai nhịp.',
          callout: 'Nhiều người ngại bật camera vì nghĩ hình ảnh khuôn mặt và căn phòng của mình bị gửi lên máy chủ.'
        },
        {
          heading: 'Ba chỗ vướng, ba câu trả lời',
          cards: [
            { title: 'Thiếu chỗ luyện tập', desc: 'Người học chủ yếu xem video, không có cơ hội thực hành ngay trên máy. Trong app: làm theo bóng mờ của bàn tay mẫu trước camera.' },
            { title: 'Không rõ đúng sai', desc: 'Tự học thì khó nhận ra lỗi về hình tay, vị trí và chuyển động. Trong app: độ khớp hiện liên tục, mũi tên chỉ vào đúng chỗ lệch.' },
            { title: 'Thiếu lộ trình theo vùng', desc: 'Ký hiệu ở Hà Nội, Hải Phòng và TP.HCM khác nhau, và ký hiệu không phải là dịch từng từ tiếng Việt. Trong app: chọn vùng ngay từ đầu, mọi video và từ điển đi theo vùng đó.' }
          ]
        },
        {
          heading: 'Một buổi học 5 phút',
          flow: [
            { step: '01 · THIẾT LẬP', title: 'Chọn phương ngữ vùng', desc: 'Chọn bộ ký hiệu TP.HCM, Hà Nội, Hải Phòng hoặc toàn quốc và quỹ thời gian 5-10 phút.' },
            { step: '02 · QUAN SÁT', title: 'Xem mẫu đa góc & tua chậm', desc: 'Xem video mẫu ở 3 góc quay, hỗ trợ giảm tốc độ để nhìn rõ khớp ngón tay.' },
            { step: '03 · THỰC HÀNH', title: 'Khớp bóng mờ trước camera', desc: 'Đặt tay theo khung bóng mờ dẫn hướng, thanh độ khớp cập nhật theo thời gian thực (từ 80% là đạt).' },
            { step: '04 · SỬA LỖI', title: 'Chỉ mũi tên đúng khớp lệch', desc: 'Báo cụ thể ngón hoặc hướng tay cần chỉnh; quá 3 lần chưa đạt thì cất vào mục ôn tập để không gây nản.' }
          ]
        },
        {
          heading: 'Nguyên tắc cho phần luyện tập',
          cards: [
            { title: 'Không bao giờ kẹt lại', desc: 'Quá 3 lần chưa đạt thì ký hiệu được ghi “cần ôn lại” và bài đi tiếp, để người mới không nản.' },
            { title: 'Kiểm tra sau khi đã luyện', desc: 'Bốn câu ôn nhanh trộn các ký hiệu vừa học, không hỏi ngay cái vừa xem. Sai thì được thử lại một lần.' },
            { title: 'Dùng lại thay vì làm mới', desc: 'Từ điển dùng lại khung video và bước làm theo bóng mờ của bài học, nên người học không phải làm quen thêm một kiểu màn hình.' }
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
            { title: 'Xin quyền camera đúng lúc', desc: 'App không hỏi quyền camera khi vừa mở. Tới bước Luyện tập mới có hộp giải thích; nếu người học từ chối thì vẫn học được từ vựng và từ điển video.' },
            { title: 'Tách “chưa thấy tay” khỏi “làm sai”', desc: 'Khi người học hạ tay nghỉ hoặc ra khỏi khung hình, app tạm dừng chấm thay vì báo đỏ, để người mới không thấy bị bắt lỗi oan.' },
            { title: 'Phản hồi bằng màu, hình, chữ và rung', desc: 'Người dùng có cả người khiếm thính lẫn người nghe, nên mỗi trạng thái đều có màu, biểu tượng, nhãn chữ ngắn và nhịp rung. Người mù màu cũng phân biệt được.' },
            { title: 'Nhận diện chạy ngay trên máy người học', desc: 'MediaPipe bắt 21 điểm khớp bàn tay và bộ phân loại TensorFlow.js chạy trong trình duyệt. Không khung hình nào rời khỏi thiết bị.' }
          ]
        },
        {
          heading: 'Rà lại theo 10 nguyên tắc của Nielsen',
          lead: 'Sau khi có bản chạy được, tôi rà từng màn theo 10 nguyên tắc heuristic (có AI hỗ trợ soát), chấm mức nặng từ 1 tới 3 rồi sửa lỗi nặng trước.',
          metrics: [
            { num: '18 lỗi', label: 'tìm ra trên 10 nguyên tắc.' },
            { num: '8 đã sửa', label: 'gồm 5 trên 6 lỗi mức nặng nhất, như chữ nội dung chỉ 10–12px và bài kiểm tra không có lối bỏ qua camera.' },
            { num: '10 còn lại', label: 'phần lớn mức nhẹ, ví dụ chưa có thao tác tắt cho người dùng quen.' }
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
          heading: 'Đã làm xong',
          metrics: [
            { num: '100 ký hiệu', label: 'có video mẫu và nhãn nhận diện. App chạy trên web, đóng gói được sang iOS và Android.' },
            { num: '4 vùng ký hiệu', label: 'chuẩn toàn quốc, TP.HCM, Hà Nội và Hải Phòng; video và từ điển đổi theo vùng đã chọn.' },
            { num: '0 khung hình', label: 'gửi lên máy chủ; 21 điểm khớp tay được xử lý ngay trên máy.' }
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
          heading: 'Công việc ở hai nhà máy (2017 – 2024)',
          lead: 'Bảy năm ở Đức Phát và Piramic Saigon, tôi làm hai việc: vẽ các bộ mẫu tranh gạch đủ khác để đại lý vật liệu chọn nhập, và chuẩn bị file sao cho khi in UV rồi nung men, cả lô gạch ra đúng màu bản duyệt.'
        },
        {
          heading: 'Ba dòng sản phẩm tôi thiết kế',
          cards: [
            { title: 'Tranh gạch 3D và giả ngọc ốp vách', desc: 'Tranh điểm nhấn cho phòng khách biệt thự và nhà phố: khối điêu khắc giả ngọc, hoa điểu, chủ đề phong thủy Á Đông.' },
            { title: 'Thảm gạch cho đại sảnh', desc: 'Hoa văn đối xứng tân cổ điển trải nhiều mét vuông cho sảnh khách sạn, chiếu nghỉ cầu thang, phòng khánh tiết.' },
            { title: 'Gạch họa tiết sân vườn', desc: 'Gạch lát sân chịu nắng mưa, họa tiết lặp sao cho ghép hàng trăm viên không lộ vết nối.' }
          ]
        },
        {
          heading: 'Chế bản khổ lớn và giữ màu khi in',
          steps: [
            { title: 'File lớn và trừ hao đường ron', desc: 'Một bức tranh tường ghép từ hàng chục viên 80×80 cm cần độ phân giải cao để đứng sát vẫn thấy nét. Khi chia file theo từng viên, tôi tính trước độ hụt của khe ron để đường vòm và khuôn mặt không bị gãy.' },
            { title: 'Tách lớp mực trắng và dầu bóng', desc: 'File cho máy in UV được tách riêng lớp lót trắng, lớp màu CMYK và lớp phủ bóng theo từng chi tiết như cánh hoa, gân đá, để bề mặt gạch có độ nổi.' },
            { title: 'Hồ sơ màu riêng cho từng máy', desc: 'Mực UV và men nung đổi màu nhiều sau nhiệt, nhất là màu da, vàng kim và xanh ngọc. Tôi đo và lập hồ sơ màu ICC cho từng cấu hình máy ở xưởng để giảm in hỏng.' },
            { title: 'Catalogue chia theo không gian', desc: 'Nhân viên cửa hàng vật liệu ở tỉnh thường không rành nội thất. Tôi sắp lại thư viện mẫu theo phòng khách, sảnh, cầu thang, phòng thờ và ghép mẫu gạch lên ảnh nhà thô của khách để họ dễ chọn.' }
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
          heading: 'Quy mô',
          metrics: [
            { num: '200+ mẫu', label: 'tranh gạch 3D, giả ngọc và thảm gạch sảnh thiết kế cho hai nhà máy.' },
            { num: '7 năm', label: 'làm chế bản, cân màu máy in UV và theo dõi thành phẩm sau nung.' },
            { num: '80×80 cm', label: 'khổ từng viên; ghép hàng chục viên lên một mảng tường vẫn khớp nét.' }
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
