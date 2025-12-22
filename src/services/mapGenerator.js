// 그라운드 카드 맵 생성기 - 템플릿 기반

// 최대 문제 개수
export const MAX_QUIZ_COUNT = 6;

// 문제 개수별 미리 정의된 템플릿
// 맵 크기: 28행 x 50열
// 벽 열(wallCols)은 해당 공간의 마지막 열에 포함됨 (Sample001.json 형식)
const TEMPLATES = {
    3: {
        // 3문제: 시작(0-12포함), 1번(13-25포함), 2번(26-38포함), 최종(39-49)
        // 벽은 각 공간의 마지막 열에 배치
        wallCols: [12, 25, 38],
        spaceCols: [
            { start: 0, end: 12, center: 6 },       // 시작 광장 (벽 12 포함)
            { start: 13, end: 25, center: 19 },     // 1번 관문 (벽 25 포함)
            { start: 26, end: 38, center: 32 },     // 2번 관문 (벽 38 포함)
            { start: 39, end: 49, center: 44 }      // 최종 목적지
        ]
    },
    4: {
        // 4문제: 10칸씩
        wallCols: [9, 19, 29, 39],
        spaceCols: [
            { start: 0, end: 9, center: 5 },        // 시작 (벽 9 포함)
            { start: 10, end: 19, center: 15 },     // 1번 (벽 19 포함)
            { start: 20, end: 29, center: 25 },     // 2번 (벽 29 포함)
            { start: 30, end: 39, center: 35 },     // 3번 (벽 39 포함)
            { start: 40, end: 49, center: 45 }      // 최종
        ]
    },
    5: {
        // 5문제: 약 8칸씩
        wallCols: [7, 15, 23, 31, 39],
        spaceCols: [
            { start: 0, end: 7, center: 4 },
            { start: 8, end: 15, center: 12 },
            { start: 16, end: 23, center: 20 },
            { start: 24, end: 31, center: 28 },
            { start: 32, end: 39, center: 36 },
            { start: 40, end: 49, center: 45 }
        ]
    },
    6: {
        // 6문제: 약 7칸씩
        wallCols: [6, 13, 20, 27, 34, 41],
        spaceCols: [
            { start: 0, end: 6, center: 3 },
            { start: 7, end: 13, center: 10 },
            { start: 14, end: 20, center: 17 },
            { start: 21, end: 27, center: 24 },
            { start: 28, end: 34, center: 31 },
            { start: 35, end: 41, center: 38 },
            { start: 42, end: 49, center: 46 }
        ]
    }
};

// 색상 팔레트
const COLORS = [
    { color: "#F5F5F5", colorId: "gray" },     // 시작
    { color: "#FFE99E", colorId: "yellow" },   // 1번
    { color: "#C8E6C9", colorId: "green" },    // 2번
    { color: "#D1C4E9", colorId: "purple" },   // 3번
    { color: "#FFCCBC", colorId: "orange" },   // 4번
    { color: "#B3E5FC", colorId: "blue" },     // 5번
    { color: "#F8BBD0", colorId: "pink" },     // 6번
];

const KOREAN_ORDINALS = ["첫", "두", "세", "네", "다섯", "여섯"];

export function generateQuizRaceMap(quizzes, mapName = '퀴즈 레이스') {
    const ROWS = 28;
    const COLS = 50;
    const numQuizzes = Math.min(quizzes.length, MAX_QUIZ_COUNT);

    // 템플릿 가져오기 (없으면 가장 가까운 것 사용)
    const template = TEMPLATES[numQuizzes] || TEMPLATES[Math.min(numQuizzes, MAX_QUIZ_COUNT)];
    const numSpaces = template.spaceCols.length;

    const mapData = {
        version: "1.0",
        exportedAt: new Date().toISOString(),
        mapData: {
            cells: {},
            objects: {},
            objectConfigs: {},
            spaces: [],
            defaultSpaceId: "space-start",
            backgroundColor: "linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)",
            backgroundId: "sky",
            gridSize: { rows: ROWS, cols: COLS }
        }
    };

    // 공간 생성
    template.spaceCols.forEach((space, i) => {
        const spaceId = i === 0 ? "space-start" : `space-room-${i}`;
        const colorInfo = COLORS[i % COLORS.length];

        let spaceName, description;
        if (i === 0) {
            spaceName = "시작 광장";
            description = "도전이 시작되는 곳입니다.";
        } else if (i === numSpaces - 1) {
            spaceName = "최종 목적지";
            description = "모든 문제를 해결했습니다!";
        } else {
            spaceName = `${KOREAN_ORDINALS[i - 1] || i} 번째 관문`;
            description = `${i}번 문제를 풀어야 들어올 수 있습니다.`;
        }

        const cellCount = (space.end - space.start + 1) * ROWS;

        const spaceData = {
            id: spaceId,
            name: spaceName,
            description: description,
            color: colorInfo.color,
            colorId: colorInfo.colorId,
            cellCount: cellCount,
            center: { row: 13, col: space.center },
            isPasswordProtected: i > 0,
            password: i > 0 && i <= numQuizzes ? quizzes[i - 1].answer : ""
        };

        if (i > 0) {
            spaceData.textureId = "none";
            spaceData.isCapacityLimited = false;
            spaceData.capacity = 0;
        }

        mapData.mapData.spaces.push(spaceData);

        // 셀 매핑 (벽 열 포함 - 모든 셀이 공간에 속함)
        for (let r = 0; r < ROWS; r++) {
            for (let c = space.start; c <= space.end; c++) {
                mapData.mapData.cells[`${r}-${c}`] = spaceId;
            }
        }
    });

    // 벽(brick) 배치 - 통로 row 13만 제외
    template.wallCols.forEach((wallCol, idx) => {
        if (idx >= numQuizzes) return;

        // 세로 벽 (row 13만 비움 = 통로)
        for (let r = 0; r < ROWS; r++) {
            if (r !== 13) {
                mapData.mapData.objects[`${r}-${wallCol}`] = "brick";
            }
        }

        // 퀴즈 표지판 (벽 바로 앞, row 12)
        const signRow = 12;
        const signCol = wallCol - 1;
        mapData.mapData.objects[`${signRow}-${signCol}`] = "sign";
        mapData.mapData.objectConfigs[`${signRow}-${signCol}`] = {
            message: `[알림] 다음 방으로 가려면 퀴즈를 푸세요!\n\n문제: ${quizzes[idx].question}`,
            size: 1
        };

        // 힌트 꽃 오브젝트 (row 14)
        const flowerRow = 14;
        const flowerCol = wallCol - 1;
        mapData.mapData.objects[`${flowerRow}-${flowerCol}`] = "flower";
        mapData.mapData.objectConfigs[`${flowerRow}-${flowerCol}`] = {
            message: quizzes[idx].question,
            isPasswordProtected: false,
            password: "",
            size: 1
        };
    });

    // 최종 목적지 축하 나무
    const lastSpace = template.spaceCols[numSpaces - 1];
    const treePos = `13-${lastSpace.center}`;
    mapData.mapData.objects[treePos] = "tree";
    mapData.mapData.objectConfigs[treePos] = {
        message: "탈출 성공! 당신은 퀴즈 왕입니다!",
        size: 2
    };

    return mapData;
}

export function downloadMapJson(mapData, filename) {
    const blob = new Blob([JSON.stringify(mapData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function generateCsvTemplate() {
    const template = `질문,정답
대한민국의 수도는?,서울
사과를 영어로 하면?,apple
10 + 20은?,30`;

    const blob = new Blob(['\uFEFF' + template], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '퀴즈_템플릿.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function parseCsv(text) {
    const rows = text.split('\n').filter(row => row.trim() !== '');
    const quizzes = [];

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (i === 0 && (row.includes('질문') || row.toLowerCase().includes('question'))) {
            continue;
        }

        const [question, answer] = row.split(',').map(item => item.trim());
        if (question && answer) {
            quizzes.push({ question, answer });
        }
    }

    return quizzes.slice(0, MAX_QUIZ_COUNT);
}
