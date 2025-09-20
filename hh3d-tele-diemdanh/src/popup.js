document.addEventListener("DOMContentLoaded", () => {
  console.log('DOM Content Loaded');
  const resultEl = document.getElementById("result-message");
  const setResult = (msg, isError = false) => {
    if (resultEl) {
      resultEl.textContent = msg;
      resultEl.style.color = isError ? "#c9302c" : "#333";
    }
  };

  // ===== COUNTER SYSTEM cho THÍ LUYỆN, BÍ CẢNH, HOANG VỰC, PHÚC LỢI ĐƯỜNG =====
  const STORAGE_KEYS = {
    THI_LUYEN: 'hh3d_thi_luyen_counter',
    BI_CANH: 'hh3d_bi_canh_counter',
    HOANG_VUC: 'hh3d_hoang_vuc_counter',
    PHUC_LOI_DUONG: 'hh3d_phuc_loi_duong_counter'
  };
  
  let thiLuyenCounter = 0;
  let biCanhCounter = 0;
  let hoangVucCounter = 0;
  let phucLoiDuongCounter = 0;
  
  const counterDisplays = {
    thiLuyen: document.getElementById('thi-luyen-counter'),
    biCanh: document.getElementById('bi-canh-counter'),
    hoangVuc: document.getElementById('hoang-vuc-counter'),
    phucLoiDuong: document.getElementById('phuc-loi-duong-counter')
  };
  
  const counterControls = {
    thiLuyen: document.getElementById('thi-luyen-controls'),
    biCanh: document.getElementById('bi-canh-controls'),
    hoangVuc: document.getElementById('hoang-vuc-controls'),
    phucLoiDuong: document.getElementById('phuc-loi-duong-controls')
  };
  
  console.log('Counter controls:', counterControls);
  
  const increaseButtons = {
    thiLuyen: document.getElementById('thi-luyen-increase'),
    biCanh: document.getElementById('bi-canh-increase'),
    hoangVuc: document.getElementById('hoang-vuc-increase'),
    phucLoiDuong: document.getElementById('phuc-loi-duong-increase')
  };
  
  const decreaseButtons = {
    thiLuyen: document.getElementById('thi-luyen-decrease'),
    biCanh: document.getElementById('bi-canh-decrease'),
    hoangVuc: document.getElementById('hoang-vuc-decrease'),
    phucLoiDuong: document.getElementById('phuc-loi-duong-decrease')
  };
  
  const resetButtons = {
    thiLuyen: document.getElementById('thi-luyen-reset'),
    biCanh: document.getElementById('bi-canh-reset'),
    hoangVuc: document.getElementById('hoang-vuc-reset'),
    phucLoiDuong: document.getElementById('phuc-loi-duong-reset')
  };

  // Auto-hide timer cho các counter
  let autoHideTimers = {
    thiLuyen: null,
    biCanh: null,
    hoangVuc: null,
    phucLoiDuong: null
  };

  // Show counter với auto-hide
  const showCounter = (type) => {
    console.log('showCounter called with type:', type);
    const controlsElement = counterControls[type];
    console.log('controlsElement:', controlsElement);
    
    if (controlsElement) {
      console.log('Before show - classes:', controlsElement.className);
      controlsElement.classList.remove('hidden');
      controlsElement.classList.add('show');
      console.log('After show - classes:', controlsElement.className);
      
      // Clear existing timer
      if (autoHideTimers[type]) {
        clearTimeout(autoHideTimers[type]);
      }
      
      // Set new auto-hide timer (5 giây)
      autoHideTimers[type] = setTimeout(() => {
        hideCounter(type);
      }, 5000);
    } else {
      console.error('Counter controls element not found for type:', type);
    }
  };

  // Hide counter
  const hideCounter = (type) => {
    console.log('hideCounter called with type:', type);
    const controlsElement = counterControls[type];
    if (controlsElement) {
      controlsElement.classList.add('hidden');
      controlsElement.classList.remove('show');
      
      // Clear timer
      if (autoHideTimers[type]) {
        clearTimeout(autoHideTimers[type]);
        autoHideTimers[type] = null;
      }
    }
  };

  // Load counters từ storage
  const loadCounters = async () => {
    try {
      const result = await chrome.storage.local.get(Object.values(STORAGE_KEYS));
      thiLuyenCounter = result[STORAGE_KEYS.THI_LUYEN] || 0;
      biCanhCounter = result[STORAGE_KEYS.BI_CANH] || 0;
      hoangVucCounter = result[STORAGE_KEYS.HOANG_VUC] || 0;
      phucLoiDuongCounter = result[STORAGE_KEYS.PHUC_LOI_DUONG] || 0;
      // Chỉ update display, không lưu lại storage
      updateDisplaysOnly();
    } catch (error) {
      console.error('Error loading counters:', error);
      thiLuyenCounter = 0;
      biCanhCounter = 0;
      hoangVucCounter = 0;
      phucLoiDuongCounter = 0;
      updateDisplaysOnly();
    }
  };

  // Update displays only (không lưu storage)
  const updateDisplaysOnly = () => {
    if (counterDisplays.thiLuyen) {
      counterDisplays.thiLuyen.textContent = thiLuyenCounter;
    }
    if (counterDisplays.biCanh) {
      counterDisplays.biCanh.textContent = biCanhCounter;
    }
    if (counterDisplays.hoangVuc) {
      counterDisplays.hoangVuc.textContent = hoangVucCounter;
    }
    if (counterDisplays.phucLoiDuong) {
      counterDisplays.phucLoiDuong.textContent = phucLoiDuongCounter;
    }
  };

  // Save counter vào storage
  const saveCounter = async (type, value) => {
    try {
      await chrome.storage.local.set({ [STORAGE_KEYS[type]]: value });
    } catch (error) {
      console.error('Error saving counter:', error);
    }
  };

  // Update display cho một counter cụ thể
  const updateCounterDisplay = (displayElement) => {
    if (displayElement) {
      // Thêm visual effect khi counter thay đổi
      displayElement.style.transform = 'scale(1.2)';
      setTimeout(() => {
        displayElement.style.transform = 'scale(1)';
      }, 150);
    }
  };

  // Update tất cả counter displays và lưu vào storage
  const updateAllCounterDisplays = async () => {
    if (counterDisplays.thiLuyen) {
      counterDisplays.thiLuyen.textContent = thiLuyenCounter;
      await saveCounter('THI_LUYEN', thiLuyenCounter);
    }
    if (counterDisplays.biCanh) {
      counterDisplays.biCanh.textContent = biCanhCounter;
      await saveCounter('BI_CANH', biCanhCounter);
    }
    if (counterDisplays.hoangVuc) {
      counterDisplays.hoangVuc.textContent = hoangVucCounter;
      await saveCounter('HOANG_VUC', hoangVucCounter);
    }
    if (counterDisplays.phucLoiDuong) {
      counterDisplays.phucLoiDuong.textContent = phucLoiDuongCounter;
      await saveCounter('PHUC_LOI_DUONG', phucLoiDuongCounter);
    }
  };

  // Setup counter controls
  const setupCounterControls = (type, counterVar, displayElement, increaseBtn, decreaseBtn, resetBtn, label) => {
    // Increase counter
    if (increaseBtn) {
      increaseBtn.addEventListener('click', async () => {
        if (type === 'THI_LUYEN') thiLuyenCounter++;
        else if (type === 'BI_CANH') biCanhCounter++;
        else if (type === 'HOANG_VUC') hoangVucCounter++;
        else if (type === 'PHUC_LOI_DUONG') phucLoiDuongCounter++;
        
        updateCounterDisplay(displayElement);
        await updateAllCounterDisplays();
        const currentValue = type === 'THI_LUYEN' ? thiLuyenCounter : type === 'BI_CANH' ? biCanhCounter : type === 'HOANG_VUC' ? hoangVucCounter : phucLoiDuongCounter;
        setResult(`Đã tăng counter ${label} lên ${currentValue}`);
        
        // Show counter với auto-hide
        const typeKey = type === 'THI_LUYEN' ? 'thiLuyen' : type === 'BI_CANH' ? 'biCanh' : type === 'HOANG_VUC' ? 'hoangVuc' : 'phucLoiDuong';
        showCounter(typeKey);
      });
    }

    // Decrease counter  
    if (decreaseBtn) {
      decreaseBtn.addEventListener('click', async () => {
        const currentValue = type === 'THI_LUYEN' ? thiLuyenCounter : type === 'BI_CANH' ? biCanhCounter : type === 'HOANG_VUC' ? hoangVucCounter : phucLoiDuongCounter;
        if (currentValue > 0) {
          if (type === 'THI_LUYEN') thiLuyenCounter--;
          else if (type === 'BI_CANH') biCanhCounter--;
          else if (type === 'HOANG_VUC') hoangVucCounter--;
          else if (type === 'PHUC_LOI_DUONG') phucLoiDuongCounter--;
          
          updateCounterDisplay(displayElement);
          await updateAllCounterDisplays();
          const newValue = type === 'THI_LUYEN' ? thiLuyenCounter : type === 'BI_CANH' ? biCanhCounter : type === 'HOANG_VUC' ? hoangVucCounter : phucLoiDuongCounter;
          setResult(`Đã giảm counter ${label} xuống ${newValue}`);
          
          // Show counter với auto-hide
          const typeKey = type === 'THI_LUYEN' ? 'thiLuyen' : type === 'BI_CANH' ? 'biCanh' : type === 'HOANG_VUC' ? 'hoangVuc' : 'phucLoiDuong';
          showCounter(typeKey);
        } else {
          setResult(`Counter ${label} đã ở mức 0, không thể giảm thêm`, true);
        }
      });
    }

    // Reset counter
    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        if (type === 'THI_LUYEN') thiLuyenCounter = 0;
        else if (type === 'BI_CANH') biCanhCounter = 0;
        else if (type === 'HOANG_VUC') hoangVucCounter = 0;
        else if (type === 'PHUC_LOI_DUONG') phucLoiDuongCounter = 0;
        
        updateCounterDisplay(displayElement);
        await updateAllCounterDisplays();
        setResult(`Đã reset counter ${label} về 0`);
        
        // Show counter với auto-hide
        const typeKey = type === 'THI_LUYEN' ? 'thiLuyen' : type === 'BI_CANH' ? 'biCanh' : type === 'HOANG_VUC' ? 'hoangVuc' : 'phucLoiDuong';
        showCounter(typeKey);
      });
    }
  };

  // Setup tất cả counter controls
  setupCounterControls('THI_LUYEN', thiLuyenCounter, counterDisplays.thiLuyen, increaseButtons.thiLuyen, decreaseButtons.thiLuyen, resetButtons.thiLuyen, 'Thí Luyện');
  setupCounterControls('BI_CANH', biCanhCounter, counterDisplays.biCanh, increaseButtons.biCanh, decreaseButtons.biCanh, resetButtons.biCanh, 'Bí Cảnh');
  setupCounterControls('HOANG_VUC', hoangVucCounter, counterDisplays.hoangVuc, increaseButtons.hoangVuc, decreaseButtons.hoangVuc, resetButtons.hoangVuc, 'Hoang Vực');
  setupCounterControls('PHUC_LOI_DUONG', phucLoiDuongCounter, counterDisplays.phucLoiDuong, increaseButtons.phucLoiDuong, decreaseButtons.phucLoiDuong, resetButtons.phucLoiDuong, 'Phúc Lợi Đường');

  // Load counters khi popup mở
  loadCounters();

  // Test button tạm thời
  const testBtn = document.getElementById("show-counter");
  if (testBtn) {
    testBtn.addEventListener("click", () => {
      console.log('Show Counter button clicked');
      showCounter('thiLuyen');
      showCounter('biCanh');
      showCounter('hoangVuc');
      showCounter('phucLoiDuong');
      setResult('Đã gọi showCounter tất cả counters');
    });
  }

  // Nút TẾ LỄ (đã có sẵn của bạn)
  const teLeBtn = document.getElementById("te-le-button");
  if (teLeBtn) {
    teLeBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/danh-sach-thanh-vien-tong-mon?t=af075";
      try {
        const res = await chrome.runtime.sendMessage({ action: "openAndClick", url });
        if (res?.ok) setResult(res.message || "Đã Tế Lễ");
        else setResult(res?.error || "Lỗi không xác định", true);
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }

  // Nút ĐIỂM DANH (mới)
  const diemDanhBtn = document.getElementById("diem-danh-button");
  if (diemDanhBtn) {
    diemDanhBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/diem-danh?t=223e4";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        if (res?.ok) setResult(res.message || "Đã Điểm Danh");
        else setResult(res?.error || "Lỗi không xác định", true);
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }

  // Nút VẤN ĐÁP
  const vanDapBtn = document.getElementById("van-dap-button");
  if (vanDapBtn) {
    vanDapBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/van-dap-tong-mon";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        if (res?.ok) setResult(res.message || "Đã Mở Vấn Đáp");
        else setResult(res?.error || "Lỗi không xác định", true);
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }

  // Nút PHÚC LỢI ĐƯỜNG với counter tự động tăng
  const phucLoiDuongBtn = document.getElementById("phuc-loi-duong-button");
  if (phucLoiDuongBtn) {
    phucLoiDuongBtn.addEventListener("click", async () => {
      console.log('PHÚC LỢI ĐƯỜNG button clicked');
      const url = "https://hoathinh3d.lol/phuc-loi-duong";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        console.log('Response:', res);
        if (res?.ok) {
          // Tự động tăng counter khi thành công
          phucLoiDuongCounter++;
          updateCounterDisplay(counterDisplays.phucLoiDuong);
          await updateAllCounterDisplays();
          setResult(`Đã Mở Phúc Lợi Đường (Lần ${phucLoiDuongCounter})`);
          // Show counter với auto-hide
          console.log('About to call showCounter for phucLoiDuong');
          showCounter('phucLoiDuong');
        } else {
          setResult(res?.error || "Lỗi không xác định", true);
          // Thử show counter ngay cả khi fail để test
          console.log('Button failed, but showing counter for testing');
          showCounter('phucLoiDuong');
        }
      } catch (e) {
        setResult(e?.message || String(e), true);
        // Thử show counter ngay cả khi error để test
        console.log('Button error, but showing counter for testing');
        showCounter('phucLoiDuong');
      }
    });
  }

  // Nút TIÊN DUYÊN
  const tienDuyenBtn = document.getElementById("tien-duyen-button");
  if (tienDuyenBtn) {
    tienDuyenBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/tien-duyen";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        if (res?.ok) setResult(res.message || "Đã Mở Tiên Duyên");
        else setResult(res?.error || "Lỗi không xác định", true);
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }

  // Nút THÍ LUYỆN TÔNG MÔN với counter tự động tăng
  const thiluyentongmonBtn = document.getElementById("thi-luyen-tong-mon-button");
  if (thiluyentongmonBtn) {
    thiluyentongmonBtn.addEventListener("click", async () => {
      console.log('THÍ LUYỆN button clicked');
      const url = "https://hoathinh3d.lol/thi-luyen-tong-mon-hh3d";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        console.log('Response:', res);
        if (res?.ok) {
          // Tự động tăng counter khi thành công
          thiLuyenCounter++;
          updateCounterDisplay(counterDisplays.thiLuyen);
          await updateAllCounterDisplays();
          setResult(`Đã Mở Thí Luyện Tông Môn (Lần ${thiLuyenCounter})`);
          // Show counter với auto-hide
          console.log('About to call showCounter for thiLuyen');
          showCounter('thiLuyen');
        } else {
          setResult(res?.error || "Lỗi không xác định", true);
          // Thử show counter ngay cả khi fail để test
          console.log('Button failed, but showing counter for testing');
          showCounter('thiLuyen');
        }
      } catch (e) {
        setResult(e?.message || String(e), true);
        // Thử show counter ngay cả khi error để test
        console.log('Button error, but showing counter for testing');
        showCounter('thiLuyen');
      }
    });
  }

  // Nút THƯỞNG HOẠT ĐỘNG
  const thuongHoatDongBtn = document.getElementById("thuong-hoat-dong-button");
  if (thuongHoatDongBtn) {
    thuongHoatDongBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/bang-hoat-dong-ngay";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        if (res?.ok) setResult(res.message || "Đã Mở Thưởng Hoạt Động");
        else setResult(res?.error || "Lỗi không xác định", true);
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }

  // Nút KHOÁNG MẠCH
  const khoangMachBtn = document.getElementById("khoang-mach-button");
  if (khoangMachBtn) {
    khoangMachBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/khoang-mach";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        if (res?.ok) setResult(res.message || "Đã Mở Khoáng Mạch");
        else setResult(res?.error || "Lỗi không xác định", true);
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }

  // Nút VÒNG QUAY
  const vongQuayBtn = document.getElementById("vong-quay-button");
  if (vongQuayBtn) {
    vongQuayBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/vong-quay-phuc-van";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        if (res?.ok) setResult(res.message || "Đã Mở Vòng Quay");
        else setResult(res?.error || "Lỗi không xác định", true);
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }

  // Nút BÍ CẢNH với counter tự động tăng
  const bicanhBtn = document.getElementById("bi-canh-button");
  if (bicanhBtn) {
    bicanhBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/bi-canh-tong-mon";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        if (res?.ok) {
          // Tự động tăng counter khi thành công
          biCanhCounter++;
          updateCounterDisplay(counterDisplays.biCanh);
          await updateAllCounterDisplays();
          setResult(`Đã Mở Bí Cảnh (Lần ${biCanhCounter})`);
          // Show counter với auto-hide
          showCounter('biCanh');
        } else {
          setResult(res?.error || "Lỗi không xác định", true);
        }
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }


  // Nút HOANG VỰC với counter tự động tăng
  const hoangVucBtn = document.getElementById("hoang-vuc-button");
  if (hoangVucBtn) {
    hoangVucBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/hoang-vuc";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        if (res?.ok) {
          // Tự động tăng counter khi thành công
          hoangVucCounter++;
          updateCounterDisplay(counterDisplays.hoangVuc);
          await updateAllCounterDisplays();
          setResult(`Đã Mở Hoang Vực (Lần ${hoangVucCounter})`);
          // Show counter với auto-hide
          showCounter('hoangVuc');
        } else {
          setResult(res?.error || "Lỗi không xác định", true);
        }
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }

  // Nút LUẬN VÕ
  const luanVoBtn = document.getElementById("luan-vo-button");
  if (luanVoBtn) {
    luanVoBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/luan-vo-duong";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        if (res?.ok) setResult(res.message || "Đã Mở Luận Võ");
        else setResult(res?.error || "Lỗi không xác định", true);
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }

  // Nút ĐỔ THẠCH
  const doThachBtn = document.getElementById("do-thach-button");
  if (doThachBtn) {
    doThachBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/do-thach-hh3d";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        if (res?.ok) setResult(res.message || "Đã Mở Đổ Thạch");
        else setResult(res?.error || "Lỗi không xác định", true);
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }

  // Nút LỊCH SỬ PHIM
  const lichSuPhimBtn = document.getElementById("lich-su-phim-button");
  if (lichSuPhimBtn) {
    lichSuPhimBtn.addEventListener("click", async () => {
      const url = "https://hoathinh3d.lol/lich-su";
      try {
        const res = await chrome.runtime.sendMessage({ action: "checkInCurrentTab", url });
        if (res?.ok) setResult(res.message || "Đã Mở Lịch Sử Phim");
        else setResult(res?.error || "Lỗi không xác định", true);
      } catch (e) {
        setResult(e?.message || String(e), true);
      }
    });
  }
});
