// ==========================================
// CONTACT MODAL FUNCTIONALITY
// ==========================================

// Firebase SDK 설정 (v9 모듈 방식 대신 호환성이 좋은 CDN 스크립트 방식이 HTML에 추가되었습니다.)
// 이 파일은 HTML에서 Firebase 스크립트가 로드된 이후에 실행됩니다.

document.addEventListener('DOMContentLoaded', function () {
    const modal = document.getElementById('contactModal');
    const openModalBtn = document.getElementById('openModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const contactForm = document.getElementById('contactForm');

    // 모달 열기
    function openModal() {
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    // 모달 닫기
    function closeModal() {
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';


            // 모달을 닫을 때 폼 상태 및 성공 메시지 초기화
            if (contactForm) {
                const formGroups = contactForm.querySelectorAll('.form-group');
                formGroups.forEach(group => group.style.display = 'block');
                const submitBtn = document.getElementById('submitBtn');
                if (submitBtn) submitBtn.style.display = 'block';

                const successMessage = document.getElementById('successMessage');
                if (successMessage) successMessage.style.display = 'none';

                contactForm.reset();
            }
        }
    }

    // 모달 열기 버튼 클릭
    if (openModalBtn) {
        openModalBtn.addEventListener('click', function (e) {
            e.preventDefault();
            openModal();
        });
    }

    // 모달 닫기 버튼 클릭
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    // 오버레이 클릭 시 닫기
    if (modal) {
        modal.addEventListener('click', function (e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }

    // ESC 키로 닫기
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // 연락처 자동 포커스 이동 기능
    const phone1 = document.getElementById('phone1');
    const phone2 = document.getElementById('phone2');
    const phone3 = document.getElementById('phone3');

    if (phone1 && phone2 && phone3) {
        phone1.addEventListener('input', function () {
            if (this.value.length >= 3) phone2.focus();
        });
        phone2.addEventListener('input', function () {
            if (this.value.length >= 4) phone3.focus();
        });
    }

    // 폼 제출 처리 (Firebase에 저장)
    if (contactForm) {
        contactForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            // 연락처와 이메일 중 최소 하나는 입력했는지 검증
            const phoneVal = phone1.value.trim() + phone2.value.trim() + phone3.value.trim();
            const emailVal = document.getElementById('email-id').value.trim() + document.getElementById('email-domain').value.trim();

            if (!phoneVal && !emailVal) {
                alert("연락처 또는 이메일 중 하나는 반드시 입력해주세요.");
                return;
            }

            // 제출 버튼을 비활성화하고 로딩 텍스트 표시
            const submitBtn = document.getElementById('submitBtn');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = '전송 중...';
            submitBtn.disabled = true;

            try {
                // 폼 데이터 수집
                let phoneCombined = '';
                if (phoneVal) {
                    phoneCombined = `${phone1.value}-${phone2.value}-${phone3.value}`;
                }

                let emailCombined = '';
                if (emailVal) {
                    emailCombined = `${document.getElementById('email-id').value}@${document.getElementById('email-domain').value}`;
                }

                const formData = {
                    name: document.getElementById('name').value,
                    phone: phoneCombined,
                    email: emailCombined,
                    department: document.getElementById('department').value,
                    message: document.getElementById('message').value,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp() // 서버 시간 기록
                };

                // 전역 firebase 객체에서 firestore 가져오기
                const db = firebase.firestore();

                // 'contacts'라는 컬렉션(테이블)에 데이터 추가
                await db.collection("contacts").add(formData);

                // 전송 성공 시 버튼 텍스트 및 상태 원상 복구 (재열림 방지)
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;

                // 폼 입력 필드를 숨기고 인라인 성공 메시지 노출
                const formGroups = contactForm.querySelectorAll('.form-group');
                formGroups.forEach(group => group.style.display = 'none');
                submitBtn.style.display = 'none';

                const successMessage = document.getElementById('successMessage');
                if (successMessage) {
                    successMessage.style.display = 'block';
                }

            } catch (error) {
                console.error("Error adding document: ", error);

                // Firestore 관련 세부 오류 안내
                if (error.code === 'not-found' || (error.message && error.message.includes('404'))) {
                    alert("데이터베이스 연결 실패 (404): Firebase 콘솔에서 'Firestore Database'를 아직 생성하지 않았을 수 있습니다. Firestore를 생성해주세요.");
                } else if (error.code === 'permission-denied') {
                    alert("권한 거부: Firestore 보안 규칙 확인이 필요합니다.");
                } else {
                    alert("접수 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.\n상세: " + error.message);
                }

                // 에러 발생 시 버튼 원상 복구
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }
});


// ==========================================
// PROJECT MODAL FUNCTIONALITY
// ==========================================

document.addEventListener('DOMContentLoaded', function () {
    // 프로젝트 데이터
    const projectData = {
        'page1-plan': {
            "title": "사업계획 · KPI 체계 설계",
            "category": "PAGE1 · 전략기획",
            "image": "./img/Business-Planning.png",
            "background": "사업부장 직속으로 2027년 사업부 사업계획(매출 부문)을 넘겨받아 매출 · 비용 계획을 작성하고, 사업부 KPI 측정 체계를 설계했습니다.<br /><br />계획과 실적을 따로 보던 구조를 KPI 정의서와 대시보드로 묶어, 사업계획부터 월 실적 보고까지 하나의 기준으로 통합했습니다.",
            "results": [
                        "작성 항목 18건을 WBS 47개 과제로 관리",
                        "KPI 정의서 수립 (사업부 지표 10개 · 팀 지표 13개)",
                        "재경 실적과 연동한 KPI 대시보드 구축",
                        "내부 사업계획서 42장 작성"
            ],
            "websiteUrl": "#",
            "pdfUrl": "./pdf/page1-plan.pdf"
        },
        'page1-pricing': {
            "title": "솔루션 가격 정책 리뉴얼",
            "category": "PAGE1 · 전략기획",
            "image": "./img/Strategy.png",
            "background": "견적 파일마다 달랐던 솔루션 단가를 과거 계약 237건 대조로 바로잡고, 판매 방식별 가격 기준과 협상 하한을 세웠습니다.<br /><br />고객사 사용 인원을 취합해 적정가를 분석하고, 대표 보고를 거쳐 확정한 기준을 계약서와 견적 양식에 반영했습니다.",
            "results": [
                        "과거 계약 237건 대조로 단가 기준선 산출",
                        "판매 방식 3종 (구독 · 사이트 라이선스 · 일시구매+유지보수) 기준 확정",
                        "협상 하한과 사전 승인 절차 명문화",
                        "표준계약서 · 견적서 · 견적 계산기에 일괄 반영"
            ],
            "websiteUrl": "#",
            "pdfUrl": "./pdf/page1-pricing.pdf"
        },
        'page1-contract': {
            "title": "계약관리 체계 구축",
            "category": "PAGE1 · 전략기획",
            "image": "./img/People-Management.png",
            "background": "제약 · 바이오 고객사 20여 곳의 신규 · 갱신 계약을 전담하며, 지연과 독소조항을 체결 전에 잡아내는 관리 체계를 만들었습니다.<br /><br />계약 진행을 매일 자동 기록하고, 독소조항 판별 기준과 계약별 기록 보관 체계를 세웠습니다.",
            "results": [
                        "2026년 4분기 통제 가능 지연 0건",
                        "독소조항이 남은 채 체결된 계약 0건",
                        "독소조항 판별 기준 수립 (7유형 · 3등급)",
                        "계약 자료 136건 정합성 검증, 표준계약서 4종 개정"
            ],
            "websiteUrl": "#",
            "pdfUrl": "./pdf/page1-contract.pdf"
        },
        'page1-ai': {
            "title": "AI 업무 자동화 · 효율 수치화",
            "category": "PAGE1 · 전략기획",
            "image": "./img/AI-Automation.png",
            "background": "계약서 검토 · 견적 발행 · 계약 대장 · 정산 목록 등 반복 업무를 AI Agent로 자동화하고, 절감 시간을 수치로 관리했습니다.<br /><br />작업 시간을 자동으로 기록해 수기 기준값과 비교하는 측정 체계를 함께 만들었습니다.",
            "results": [
                        "계약서 검토 시간 94% 단축 (건당 180분 → 10분 이내)",
                        "자동 흐름 10여 종 운영",
                        "11월 측정 업무 기준 33시간 절감",
                        "사용 안내서 · 기능명세서 팀 배포"
            ],
            "websiteUrl": "#",
            "pdfUrl": "./pdf/page1-ai.pdf"
        },
        'page1-expo': {
            "title": "박람회 성과 분석",
            "category": "PAGE1 · 전략기획",
            "image": "./img/Problem-Definition-Solving.png",
            "background": "제약 · 바이오 박람회 참가 실무를 맡아 초청부터 현장 운영, 결과 분석까지 수행했습니다.<br /><br />리드를 등급으로 나누고, 성과가 나온 경로와 작동하지 않은 경로를 구분해 다음 행사의 기준선을 세웠습니다.",
            "results": [
                        "초청 메일 790명 발송, 설문 랜딩 페이지 제작",
                        "리드 103건 확보, 4개 등급으로 분류",
                        "최우선 등급 5건 확보 (목표 100% 달성)",
                        "원인 분석과 개선안을 결과보고서로 제출"
            ],
            "websiteUrl": "#",
            "pdfUrl": "./pdf/page1-expo.pdf"
        },
        dashboard: {
            title: '데이터 대시보드 페이지 기획·제작',
            category: 'CEO Staff',
            image: './img/dashboard.png',
            background: '경영진의 의사결정을 지원하기 위해 실시간 KPI 모니터링이 가능한 데이터 대시보드를 기획하고 제작했습니다.<br /><br />기존에 흩어져 있던 데이터를 한눈에 파악할 수 있도록 시각화하여 업무 효율성을 크게 향상시켰습니다.',
            results: [
                '실시간 KPI 모니터링 시스템 구축',
                '데이터 기반 의사결정 시간 50% 단축',
                '주요 지표 시각화로 경영진 보고 효율화'
            ],
            websiteUrl: 'https://jseongeon.github.io/teheran-dashboard-mockup/',
            websiteText: '대시보드 가기',
            websiteSubText: '(목업 데이터 사이트 제공)',
            pdfUrl: 'https://drive.google.com/file/d/1E7Gx9rxotHPo3bwrVOl0jZL5CtZ1BvnC/view?usp=sharing'
        },
        bill: {
            title: '고객청구서 UX 개선 기획·제작',
            category: 'CEO Staff',
            image: './img/bill.png',
            background: '고객 불만이 많았던 청구서의 사용자 경험을 전면 개선했습니다.<br /><br />복잡한 정보 구조를 단순화하고, 직관적인 디자인을 적용하여 고객 만족도를 높였습니다.',
            results: [
                '고객 문의 30% 감소',
                '청구서 이해도 향상',
                '디자인 일관성 확보'
            ],
            websiteUrl: 'https://jseongeon.github.io/invoiceCX/',
            pdfUrl: 'https://drive.google.com/file/d/1cget5mZEjJAag_vXqlmjBgLfYYooffFI/view?usp=sharing'
        },
        process: {
            title: '업무 프로세스 개선 기획·실행',
            category: 'CEO Staff',
            image: './img/process.png',
            background: '업무 프로세스의 비효율 지점을 진단하고 최적화 전략을 수립·실행했습니다.<br /><br />협업 흐름의 병목을 해소하고 불필요한 절차를 간소화하여 효율적인 업무 구조를 완성했습니다.',
            results: [
                '업무 처리 효율 74% 향상',
                '내부 만족도 30%에서 95%로 개선',
                '표준 운영 절차(SOP) 매뉴얼 구축'
            ],
            websiteUrl: 'https://jseongeon.github.io/portfolio_patent_process/',
            pdfUrl: 'https://drive.google.com/file/d/1kkhHUAbCCQ_azZOnJnN7ybsUgnd7ShlC/view?usp=drive_link'
        },
        dataanalysis: {
            title: '데이터 분석·리포트 작성',
            category: 'CEO Staff',
            image: './img/dataanalysis.png',
            background: '다양한 비즈니스 데이터를 분석하여 인사이트를 도출하고, 경영진에게 전략적 의사결정을 위한 리포트를 작성했습니다.',
            results: [
                '월간 경영 리포트 체계화',
                '데이터 기반 전략 수립 지원',
                '핵심 지표 트렌드 분석 및 예측'
            ],
            websiteUrl: 'https://jseongeon.github.io/data-report/',
            pdfUrl: 'https://drive.google.com/file/d/14sZyuWbqqTnhhvJXlN4HtnKYziyzMb9F/view?usp=sharing'
        },
        reminder: {
            title: '리마인드 CRM 리타켓팅 앱 기획·제작',
            category: 'CEO Staff',
            image: './img/remiderapp.png',
            background: '고객 이탈 방지와 재구매 유도를 위한 CRM 리타켓팅 앱을 기획하고 제작했습니다.<br /><br />고객 행동 데이터를 분석하여 최적의 타이밍에 맞춤 메시지를 전송합니다.',
            results: [
                '고객 재방문율 25% 증가',
                '맞춤형 리타켓팅 캠페인 운영',
                '고객 생애가치(LTV) 향상'
            ],
            websiteUrl: 'https://jseongeon.github.io/remind-portfolio/',
            pdfUrl: 'https://drive.google.com/file/d/1ogx_pdtXcAE33tnAhoXDi1-iZYfjSZU4/view?usp=sharing'
        },
        faq: {
            title: '특허법인 자주묻는질문 FAQ 페이지 기획·제작',
            category: 'CEO Staff',
            image: './img/questions.png',
            background: '특허법인 고객들의 반복 문의를 줄이기 위해 체계적인 FAQ 페이지를 기획하고 제작했습니다.<br /><br />카테고리별 분류와 tel: 기능을 통해 고객이 쉽게 접근할 수 있도록 했습니다.',
            results: [
                '해당 문의 고객 약 35% 감소',
                '셀프 서비스 이용률 증가',
                '고객 만족도 향상'
            ],
            websiteUrl: 'https://jseongeon.github.io/teheranFQA/',
            pdfUrl: 'https://drive.google.com/file/d/1qtzKzGrtEy89ZUZwCW1LwknqfnKZdWG6/view?usp=sharing'
        },
        kakaopay: {
            title: '카카오페이 UI·UX 개선 기획',
            category: 'Project',
            image: './img/kakakopay.png',
            background: '카카오페이 서비스의 사용자 경험을 분석하고 개선안을 기획했습니다.<br /><br />사용자 리서치를 바탕으로 직관적인 인터페이스와 편리한 결제 플로우를 제안했습니다.',
            results: [
                '카카오페이 앱 UX 분석 및 문제점 도출',
                '개선된 UI/UX 프로토타입 제작',
                '사용자 플로우 최적화 방안 제안'
            ],
            websiteUrl: 'https://jseongeon.github.io/kakaoPortfolio/',
            pdfUrl: 'https://drive.google.com/file/d/1bLqiZl0RSQDgnq-Cg3uttcLz1hyYtudT/view?usp=sharing'
        },
        lottegiants: {
            title: '롯데 자이언츠 3000만 관중 달성 이벤트 기획',
            category: 'Project',
            image: './img/lottegiants.png',
            background: '롯데 자이언츠의 역사적인 3000만 관중 달성을 기념하는 이벤트를 기획했습니다.<br /><br />팬들과 함께하는 참여형 이벤트를 통해 브랜드 충성도를 높이고 화제성을 창출했습니다.',
            results: [
                '우수상 수상',
                '데이터 기반 전략 수립',
                '중간평가 1위'
            ],
            websiteUrl: 'https://jseongeon.github.io/Lotte-Giants-Project/',
            pdfUrl: 'https://drive.google.com/file/d/1iQq2iKrEJ2Zc5GenPtnBmEaDN_738Own/view?usp=sharing'
        },
        newsletter: {
            title: '특허법인 뉴스레터 자동화 시스템 구축',
            category: 'CEO Staff',
            image: './img/workflow.png',
            background: '매주 4시간 이상 소요되던 뉴스레터 수동 작업(뉴스 검색, 기사 선별, 요약 작성, 이메일 편집, 발송)을 n8n + Docker 기반으로 완전 자동화했습니다.<br /><br />담당자는 Google Sheets에서 체크박스를 클릭하는 것만으로(약 5분) 뉴스레터 발송이 완료됩니다.',
            results: [
                '자동화율 98% 달성 (수동 작업 5분, 나머지 전체 자동)',
                '주간 업무 시간 4시간 → 5분으로 단축',
                '기사당 카드뉴스 14장 자동 생성 (AI 2종 x 7장)',
                '94개 노드, 4개 트리거로 구성된 완전 자동화 워크플로우 구축'
            ],
            websiteUrl: 'https://jseongeon.github.io/newsletter-automation/',
            pdfUrl: 'https://drive.google.com/file/d/1w-P1Q9sGYBP_vtMy9iCyJfDHhAX8MqDj/view?usp=sharing'
        },
        'case-auto': {
            title: '업무사례 자동화 시스템 구축',
            category: 'Project',
            image: './img/case-auto.png',
            background: 'KIPRIS(특허청 데이터베이스)의 신규 등록 데이터를 자동으로 수집하여 AI로 분석하고 콘텐츠화하여 홈페이지에 게시하는 전 과정을 완전 자동화했습니다.<br /><br />n8n과 Docker를 활용하여 데이터 파이프라인을 구축하고, 80시간 이상 소요되던 누적 업무를 1시간 30분 이내로 단축해 40배 이상의 업무 효율 향상을 달성했습니다.',
            results: [
                '데이터 수집 시간 100% 절감 (주 2~3시간 → 0분)',
                '글 작성 시간 95% 절감 (건당 30분~1시간 → 건당 1분+검토)',
                '주간 콘텐츠 발행 가능 건수 40배 증가 (1~2건 → 최대 80건)',
                '사람의 실수로 인한 데이터 누락 현상 0건 해결'
            ],
            websiteUrl: 'https://jseongeon.github.io/case-auto/',
            pdfUrl: 'https://drive.google.com/file/d/1L4RQo38uAsnMo4b4FizKyaodK6wxI2d_/view?usp=sharing'
        }
    };

    // DOM 요소
    const projectModal = document.getElementById('projectModal');
    const projectModalClose = document.getElementById('projectModalClose');
    const projectCards = document.querySelectorAll('.project-card[data-project]');

    // 모달 내부 요소
    const modalImage = document.getElementById('projectModalImage');
    const modalCategory = document.getElementById('projectModalCategory');
    const modalTitle = document.getElementById('projectModalTitle');
    const modalBackground = document.getElementById('projectModalBackground');
    const modalResults = document.getElementById('projectModalResults');
    const modalWebsite = document.getElementById('projectModalWebsite');
    const modalPdf = document.getElementById('projectModalPdf');

    // 프로젝트 모달 열기
    function openProjectModal(projectId) {
        const project = projectData[projectId];
        if (!project || !projectModal) return;

        // 데이터 채우기
        modalImage.src = project.image;
        modalImage.alt = project.title;
        modalCategory.textContent = project.category;
        modalTitle.textContent = project.title;
        modalBackground.innerHTML = project.background;

        // 성과 리스트 생성
        modalResults.innerHTML = '';
        project.results.forEach(result => {
            const li = document.createElement('li');
            li.textContent = result;
            modalResults.appendChild(li);
        });

        // 버튼 URL 설정
        if (project.websiteUrl && project.websiteUrl !== '#') {
            modalWebsite.href = project.websiteUrl;
            modalWebsite.classList.remove('disabled');
            // 버튼 텍스트 변경 (websiteText가 있으면 사용, 없으면 기본값)
            const websiteTextNode = modalWebsite.childNodes[modalWebsite.childNodes.length - 1];
            websiteTextNode.textContent = project.websiteText || '웹사이트 가기';
        } else {
            modalWebsite.href = '#';
            modalWebsite.classList.add('disabled');
            const websiteTextNode = modalWebsite.childNodes[modalWebsite.childNodes.length - 1];
            websiteTextNode.textContent = project.websiteText || '웹사이트 가기';
        }

        // 웹사이트 연결이 없는 프로젝트는 단추를 숨김 (PDF 단추가 가로를 채움)
        modalWebsite.style.display = (project.websiteUrl && project.websiteUrl !== '#') ? '' : 'none';

        if (project.pdfUrl && project.pdfUrl !== '#') {
            modalPdf.href = project.pdfUrl;
            modalPdf.classList.remove('disabled');
        } else {
            modalPdf.href = '#';
            modalPdf.classList.add('disabled');
        }

        // 웹사이트 보조 텍스트 처리
        const buttonsContainer = document.querySelector('#projectModal .project-modal-buttons');
        const existingSubText = buttonsContainer.parentElement.querySelector('.project-modal-btn-subtext'); // 문구는 단추 묶음 뒤에 붙으므로 부모에서 찾아 지움
        if (existingSubText) existingSubText.remove();

        if (project.websiteSubText) {
            const subText = document.createElement('p');
            subText.className = 'project-modal-btn-subtext';
            subText.textContent = project.websiteSubText;
            buttonsContainer.after(subText);
        }

        // 모달 표시
        projectModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // 프로젝트 모달 닫기
    function closeProjectModal() {
        if (projectModal) {
            projectModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    // 프로젝트 카드 클릭 이벤트
    projectCards.forEach(card => {
        card.addEventListener('click', function (e) {
            e.preventDefault();
            const projectId = this.dataset.project;
            openProjectModal(projectId);
        });
    });

    // 닫기 버튼 클릭
    if (projectModalClose) {
        projectModalClose.addEventListener('click', closeProjectModal);
    }

    // 오버레이 클릭 시 닫기
    if (projectModal) {
        projectModal.addEventListener('click', function (e) {
            if (e.target === projectModal) {
                closeProjectModal();
            }
        });
    }

    // ESC 키로 닫기
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && projectModal && projectModal.classList.contains('active')) {
            closeProjectModal();
        }
    });

    // 버튼 클릭 이벤트
    if (modalWebsite) {
        modalWebsite.addEventListener('click', function (e) {
            e.preventDefault();
            if (!this.classList.contains('disabled')) {
                const url = this.getAttribute('href');
                if (url && url !== '#') {
                    window.open(url, '_blank');
                }
            }
        });
    }

    if (modalPdf) {
        modalPdf.addEventListener('click', function (e) {
            e.preventDefault();
            if (!this.classList.contains('disabled')) {
                const url = this.getAttribute('href');
                if (url && url !== '#') {
                    window.open(url, '_blank');
                }
            }
        });
    }
});


// ==========================================
// ABOUT IMAGE MODAL (COVER LETTER) FUNCTIONALITY
// ==========================================

document.addEventListener('DOMContentLoaded', function () {
    const aboutImageTrigger = document.getElementById('aboutImageTrigger');
    const aboutImageModal = document.getElementById('aboutImageModal');
    const aboutImageModalClose = document.getElementById('aboutImageModalClose');
    const aboutModalPdf = document.getElementById('aboutModalPdf');

    // 모달 열기
    function openAboutImageModal() {
        if (aboutImageModal) {
            aboutImageModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    // 모달 닫기
    function closeAboutImageModal() {
        if (aboutImageModal) {
            aboutImageModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    // About 이미지 클릭 시 모달 열기
    if (aboutImageTrigger) {
        aboutImageTrigger.addEventListener('click', function (e) {
            e.preventDefault();
            openAboutImageModal();
        });
    }

    // 닫기 버튼 클릭
    if (aboutImageModalClose) {
        aboutImageModalClose.addEventListener('click', closeAboutImageModal);
    }

    // PDF 버튼 클릭
    if (aboutModalPdf) {
        aboutModalPdf.addEventListener('click', function (e) {
            e.preventDefault();
            const url = this.getAttribute('href');
            if (url && url !== '#') {
                window.open(url, '_blank');
            }
        });
    }

    // 오버레이 클릭 시 닫기
    if (aboutImageModal) {
        aboutImageModal.addEventListener('click', function (e) {
            if (e.target === aboutImageModal) {
                closeAboutImageModal();
            }
        });
    }

    // ESC 키로 닫기
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && aboutImageModal && aboutImageModal.classList.contains('active')) {
            closeAboutImageModal();
        }
    });
});


// ==========================================
// RESOURCE MODAL FUNCTIONALITY (이력서 / 경력기술서)
// ==========================================

document.addEventListener('DOMContentLoaded', function () {
    // 리소스 모달 설정
    const resourceModals = {
        resume: {
            modal: document.getElementById('resumeModal'),
            close: document.getElementById('resumeModalClose'),
            pdf: document.getElementById('resumeModalPdf')
        },
        career: {
            modal: document.getElementById('careerModal'),
            close: document.getElementById('careerModalClose'),
            pdf: document.getElementById('careerModalPdf')
        },
        notion: {
            modal: document.getElementById('notionModal'),
            close: document.getElementById('notionModalClose'),
            pdf: document.getElementById('notionModalWebsite')
        },
        gdrive: {
            modal: document.getElementById('gdriveModal'),
            close: document.getElementById('gdriveModalClose'),
            pdf: document.getElementById('gdriveModalWebsite')
        },
        github: {
            modal: document.getElementById('githubModal'),
            close: document.getElementById('githubModalClose'),
            pdf: document.getElementById('githubModalWebsite')
        }
    };

    // 리소스 아이템 클릭 이벤트
    const resourceItems = document.querySelectorAll('.resources-item[data-resource]');

    function openResourceModal(resourceId) {
        const config = resourceModals[resourceId];
        if (!config || !config.modal) return;

        config.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeResourceModal(resourceId) {
        const config = resourceModals[resourceId];
        if (!config || !config.modal) return;

        config.modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // 리소스 아이템 클릭
    resourceItems.forEach(item => {
        item.addEventListener('click', function (e) {
            e.preventDefault();
            const resourceId = this.dataset.resource;
            openResourceModal(resourceId);
        });
    });

    // 각 모달의 닫기 버튼, 오버레이 클릭, PDF 버튼 이벤트
    Object.keys(resourceModals).forEach(key => {
        const config = resourceModals[key];

        // 닫기 버튼
        if (config.close) {
            config.close.addEventListener('click', function () {
                closeResourceModal(key);
            });
        }

        // 오버레이 클릭
        if (config.modal) {
            config.modal.addEventListener('click', function (e) {
                if (e.target === config.modal) {
                    closeResourceModal(key);
                }
            });
        }

        // PDF 버튼
        if (config.pdf) {
            config.pdf.addEventListener('click', function (e) {
                e.preventDefault();
                const url = this.getAttribute('href');
                if (url && url !== '#') {
                    window.open(url, '_blank');
                }
            });
        }

        // ESC 키로 닫기
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && config.modal && config.modal.classList.contains('active')) {
                closeResourceModal(key);
            }
        });
    });
});
