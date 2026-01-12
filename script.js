let currentStep = 0; // เริ่มต้นที่หน้าแรก (Step 0)
const steps = document.querySelectorAll(".form-step");
const titles = [
    "ข้อมูลพื้นฐานผู้ป่วย",
    "ข้อมูลการนัดหมาย",
    "ข้อมูลทางการแพทย์เบื้องต้น"
];
const subtitles = [
    "(PATIENT BASIC INFORMATION)",
    "(APPOINTMENT DETAILS)",
    "(PRELIMINARY MEDICAL INFORMATION)"
];

// เริ่มต้นทำงาน
showStep(currentStep);

function showStep(n) {
    // แสดง Step ปัจจุบัน
    steps.forEach((step, index) => {
        step.classList.remove("active");
        if (index === n) step.classList.add("active");
    });

    // อัปเดตตัวเลข 01, 02, 03 มุมขวาบน
    document.getElementById("step-number").innerText = "0" + (n + 1);

    // อัปเดตหัวข้อ
    document.getElementById("step-title").innerText = titles[n];
    document.getElementById("step-subtitle").innerText = subtitles[n];

    // จัดการปุ่ม (ซ่อน/แสดง)
    if (n == 0) {
        document.getElementById("prevBtn").style.display = "none";
    } else {
        document.getElementById("prevBtn").style.display = "inline-block";
    }

    // เปลี่ยนข้อความปุ่มถัดไป
    if (n == (steps.length - 1)) {
        document.getElementById("nextBtn").innerHTML = "ยืนยันจองคิว <i class='fa-solid fa-check ms-2'></i>";
    } else {
        document.getElementById("nextBtn").innerHTML = "ถัดไป <i class='fa-solid fa-arrow-right ms-2'></i>";
    }
}

function nextPrev(n) {
    // ถ้ากดถัดไป (n=1) ให้ตรวจสอบข้อมูลก่อน
    if (n == 1 && !validateForm()) return false;

    // เช็คว่าถ้ากดถัดไปจาก Step สุดท้าย (คือจะกดจบแล้ว)
    if (n == 1 && currentStep == (steps.length - 1)) {
        showSummaryModal(); // เรียกฟังก์ชันโชว์สรุป
        return false; // หยุดไว้ก่อน อย่าเพิ่งเปลี่ยนหน้า
    }

    currentStep = currentStep + n;
    showStep(currentStep);
}

function showSummaryModal() {
    // ดึงค่าจาก Input มาใส่ใน Modal
    document.getElementById("sum-name").innerText = document.getElementById("fullname").value;
    
    // ดึง Text ของ Dropdown บริการ
    const serviceSelect = document.getElementById("service");
    document.getElementById("sum-service").innerText = serviceSelect.options[serviceSelect.selectedIndex].text;
    
    document.getElementById("sum-doctor").innerText = document.getElementById("doctor").value || "ไม่ระบุ";
    document.getElementById("sum-date").innerText = document.getElementById("appointDate").value;
    document.getElementById("sum-time").innerText = document.getElementById("appointTime").value;

    // เปิด Modal
    var myModal = new bootstrap.Modal(document.getElementById('summaryModal'));
    myModal.show();
}

// --- URL ของ Google Apps Script (ตรวจสอบให้แน่ใจว่าเป็น URL ล่าสุดของคุณ) ---
const scriptURL = 'https://script.google.com/macros/s/AKfycbya3uS0aPE-hGZcZRgBkaYedm4huLdpg5w0bhtxW0MF3h7jdDYzUCs9YvH6QeOaXTIM/exec';

function confirmBooking() {
    // 1. ปิด Modal
    var myModalEl = document.getElementById('summaryModal');
    var modal = bootstrap.Modal.getInstance(myModalEl);
    modal.hide();

    // 2. แสดงสถานะกำลังโหลด
    const nextBtn = document.getElementById("nextBtn");
    const originalText = nextBtn.innerHTML;
    nextBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังบันทึก...';
    nextBtn.disabled = true;

    // 3. เตรียมข้อมูลส่ง
    let formData = new FormData();
    formData.append('Name', document.getElementById('fullname').value);
    formData.append('Phone', document.getElementById('phone').value);
    formData.append('Email', document.getElementById('email').value);
    formData.append('BirthDate', document.getElementById('dob').value);
    formData.append('Gender', document.getElementById('gender').value);
    
    // ดึงชื่อบริการ (ภาษาไทย)
    const serviceSelect = document.getElementById("service");
    formData.append('Service', serviceSelect.options[serviceSelect.selectedIndex].text); 
    
    formData.append('Doctor', document.getElementById('doctor').value);
    formData.append('AppointDate', document.getElementById('appointDate').value);
    formData.append('AppointTime', document.getElementById('appointTime').value);

    // รวมข้อมูลการแพทย์ (อาการ + แพ้ยา + โรค + ประวัติ)
    let allergyInfo = document.getElementById('allergyYes').checked ? ("แพ้: " + document.getElementById('allergyDetail').value) : "ไม่มี";
    let diseaseInfo = document.getElementById('diseaseYes').checked ? ("โรค: " + document.getElementById('diseaseDetail').value) : "ไม่มี";
    let historyInfo = document.getElementById('history').options[document.getElementById('history').selectedIndex].text;
    
    let fullSymptom = `อาการ: ${document.getElementById('symptom').value} | แพ้ยา: ${allergyInfo} | โรคประจำตัว: ${diseaseInfo} | ประวัติเก่า: ${historyInfo}`;
    
    formData.append('Symptom', fullSymptom);

    // 4. ยิงข้อมูลไป Google Sheet
    fetch(scriptURL, { method: 'POST', body: formData })
        .then(response => {
            alert("✅ จองคิวสำเร็จ! ข้อมูลถูกบันทึกเรียบร้อยแล้ว");
            // เด้งกลับไปหน้าแรกทันที (ตามข้อ 3 ที่ขอมา)
            window.location.href = 'index.html'; 
        })
        .catch(error => {
            alert("❌ เกิดข้อผิดพลาด! กรุณาลองใหม่อีกครั้ง");
            console.error('Error!', error.message);
            
            // คืนค่าปุ่มให้กดได้เหมือนเดิมเผื่อลองใหม่
            nextBtn.innerHTML = originalText;
            nextBtn.disabled = false;
        });
}

function validateForm() {
    let valid = true;
    const currentStepDiv = steps[currentStep];
    
    // 1. ตรวจสอบ Input ทั่วไปที่ไม่ได้ซ่อนอยู่ (Input ปกติ + ช่องกรอกที่ถูกเปิดออกมา)
    const visibleInputs = currentStepDiv.querySelectorAll("input:not([type='radio']), select, textarea");

    visibleInputs.forEach(input => {
        // ข้ามการเช็ค ถ้า Input นั้นถูกซ่อนอยู่ (เช่น เลือก 'ไม่มี' แล้วช่องกรอกซ่อนอยู่)
        if (input.offsetParent === null && input.type !== 'hidden') return;
        
        let errorMsg = input.nextElementSibling;
        let isInputValid = true;

        // เช็คค่าว่าง (ยกเว้นหมอ)
        if (input.id !== "doctor" && input.value.trim() === "") {
            isInputValid = false;
        }

        // เช็คอีเมล
        if (input.id === "email" && input.value.trim() !== "") {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(input.value)) {
                isInputValid = false;
                if(errorMsg) errorMsg.innerText = "รูปแบบอีเมลไม่ถูกต้อง";
            }
        }

        // เช็คเบอร์โทร (ต้องครบ 10 หลัก)
        if (input.id === "phone" && input.value.trim() !== "") {
            if (input.value.length < 10) {
                isInputValid = false;
                if(errorMsg) errorMsg.innerText = "กรุณากรอกเบอร์โทรให้ครบ 10 หลัก";
            }
        }

        if (!isInputValid) {
            input.classList.add("is-invalid");
            if(errorMsg && errorMsg.classList.contains("error-message")) {
                errorMsg.style.display = "block";
            }
            valid = false;
        } else {
            input.classList.remove("is-invalid");
            if(errorMsg) errorMsg.style.display = "none";
        }
    });

    // 2. ถ้าอยู่ Step 3 ต้องเช็ค Dropdown ประวัติการรักษาด้วย
    if (currentStep === 2) { 
        const historySelect = document.getElementById("history");
        if(historySelect.value === "") {
            historySelect.classList.add("is-invalid");
            historySelect.nextElementSibling.style.display = "block";
            valid = false;
        }
    }

    return valid;
}

// --- ตรวจสอบวันทำการ (จันทร์-ศุกร์) ---
const dateInput = document.getElementById("appointDate");
dateInput.addEventListener("change", function() {
    const date = new Date(this.value);
    const day = date.getDay(); // 0 = Sunday, 6 = Saturday
    const errorMsg = document.getElementById("dateError");

    if (day === 0 || day === 6) {
        this.value = "";
        this.classList.add("is-invalid");
        errorMsg.innerText = "ขออภัย! คลินิกปิดทำการวันเสาร์-อาทิตย์";
        errorMsg.style.display = "block";
    } else {
        this.classList.remove("is-invalid");
        errorMsg.style.display = "none";
    }
});
dateInput.min = new Date().toISOString().split("T")[0];

// ฟังก์ชันเปิด-ปิดช่องกรอกข้อมูล (สำหรับ Radio Button)
function toggleInput(type, isShow) {
    const inputBox = document.getElementById(type + 'InputBox');
    const inputField = document.getElementById(type + 'Detail');
    
    if (isShow) {
        inputBox.style.display = 'block';
        inputBox.classList.add('fade-in'); 
    } else {
        inputBox.style.display = 'none';
        inputField.value = ""; // ล้างค่าเมื่อเลือก "ไม่มี"
        inputField.classList.remove("is-invalid"); // ลบแดงออก
    }
}