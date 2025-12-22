// 보물찾기 맵 생성기 - 시작점/입구 수정 버전
// 
// 핵심 수정:
// 1. 시작점(13-25)은 반드시 중앙광장에 포함
// 2. 최종방을 한쪽에 배치 (중앙 아님)
// 3. 각 방 입구가 중앙광장과 직접 연결되도록

export function generateTreasureHuntMap(quizzes, mapName = '보물찾기') {
    const ROWS = 28;
    const COLS = 50;
    const numQuizzes = Math.min(quizzes.length, 4);

    const mapData = {
        version: "1.0",
        exportedAt: new Date().toISOString(),
        mapData: {
            cells: {},
            objects: {},
            objectConfigs: {},
            spaces: [],
            defaultSpaceId: "space-center",
            backgroundColor: "linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)",
            backgroundId: "desert",
            gridSize: { rows: ROWS, cols: COLS }
        }
    };

    const COLORS = [
        { color: "#FFF9C4", colorId: "yellow" },
        { color: "#C8E6C9", colorId: "green" },
        { color: "#BBDEFB", colorId: "blue" },
        { color: "#F8BBD0", colorId: "pink" },
    ];

    // 다양하고 화려한 오브젝트 (sign은 밋밋해서 제외)
    const INTERACTIVE_OBJECTS = ["chest", "tree", "flower", "flag", "rock"];
    const BLANK_MESSAGES = [
        "📦 빈 상자...",
        "🌳 그냥 나무예요.",
        "🌸 예쁜 꽃이네요!",
        "🚩 깃발이 펄럭펄럭~",
        "🪨 평범한 바위...",
    ];

    // 1. 모든 셀을 중앙광장으로 채움 (시작점 13-25 보장)
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            mapData.mapData.cells[`${r}-${c}`] = "space-center";
        }
    }

    mapData.mapData.spaces.push({
        id: "space-center",
        name: "🏛️ 중앙 광장",
        description: "모험이 시작되는 곳!",
        color: "#ECEFF1",
        colorId: "gray",
        cellCount: ROWS * COLS,
        center: { row: 13, col: 25 },
        isPasswordProtected: false,
        password: ""
    });

    // 중앙 깃발 (시작점)
    mapData.mapData.objects[`13-25`] = "flag";
    mapData.mapData.objectConfigs[`13-25`] = {
        message: `🗺️ ${mapName}\n\n네 모서리 방을 탐험하세요!\n오브젝트를 클릭해 퀴즈를 찾으세요.\n\n정답을 맞춰 기억한 후, 최종 보물방에 입력하세요!`,
        size: 1
    };

    // 2. 방 정의 (모서리에, 벽으로 둘러싸임)
    // 입구는 반드시 방 영역과 중앙광장 사이에 있어야 함
    const TREASURE_ROOMS = [
        {
            name: "북서 동굴",
            // 방 영역 (벽 줄 제외 - 벽은 중앙광장에!)
            startRow: 0, endRow: 7, startCol: 0, endCol: 11,
            // 벽 위치 (중앙광장 쪽)
            wallRow: 8, wallCol: 12,
            entranceCol: 6,
            objectPositions: [
                { row: 2, col: 3 },
                { row: 2, col: 8 },
                { row: 4, col: 5 },
                { row: 4, col: 9 },
                { row: 6, col: 4 },
            ],
        },
        {
            name: "북동 숲",
            startRow: 0, endRow: 7, startCol: 38, endCol: 49,
            wallRow: 8, wallCol: 37,
            entranceCol: 43,
            objectPositions: [
                { row: 2, col: 40 },
                { row: 2, col: 46 },
                { row: 4, col: 42 },
                { row: 4, col: 47 },
                { row: 6, col: 44 },
            ],
        },
        {
            name: "남서 사막",
            startRow: 20, endRow: 27, startCol: 0, endCol: 11,
            wallRow: 19, wallCol: 12,
            entranceCol: 6,
            objectPositions: [
                { row: 22, col: 3 },
                { row: 22, col: 8 },
                { row: 24, col: 5 },
                { row: 24, col: 9 },
                { row: 26, col: 4 },
            ],
        },
        {
            name: "남동 바다",
            startRow: 20, endRow: 27, startCol: 38, endCol: 49,
            wallRow: 19, wallCol: 37,
            entranceCol: 43,
            objectPositions: [
                { row: 22, col: 40 },
                { row: 22, col: 46 },
                { row: 24, col: 42 },
                { row: 24, col: 47 },
                { row: 26, col: 44 },
            ],
        },
    ];

    // 3. 각 방 생성
    for (let i = 0; i < numQuizzes; i++) {
        const room = TREASURE_ROOMS[i];
        const color = COLORS[i];
        const quiz = quizzes[i];
        const spaceId = `space-room-${i + 1}`;

        mapData.mapData.spaces.push({
            id: spaceId,
            name: `🏠 ${room.name}`,
            description: `${i + 1}번 탐험 구역`,
            color: color.color,
            colorId: color.colorId,
            cellCount: (room.endRow - room.startRow + 1) * (room.endCol - room.startCol + 1),
            center: room.objectPositions[0],
            isPasswordProtected: false,
            password: ""
        });

        // 방 셀 할당 (벽 행/열 제외!)
        for (let r = room.startRow; r <= room.endRow; r++) {
            for (let c = room.startCol; c <= room.endCol; c++) {
                mapData.mapData.cells[`${r}-${c}`] = spaceId;
            }
        }

        // 벽 배치 (중앙광장에 속하는 벽 행/열에)
        // 북쪽 방들: wallRow에 가로 벽
        // 남쪽 방들: wallRow에 가로 벽
        const isNorth = room.startRow === 0;
        const isWest = room.startCol === 0;

        // 가로 벽 (북/남 경계)
        for (let c = room.startCol; c <= room.endCol; c++) {
            if (c !== room.entranceCol) {
                mapData.mapData.objects[`${room.wallRow}-${c}`] = "brick";
            }
        }

        // 세로 벽 (동/서 경계)
        const startRowForVertical = isNorth ? room.startRow : room.wallRow + 1;
        const endRowForVertical = isNorth ? room.wallRow : room.endRow;
        for (let r = startRowForVertical; r <= endRowForVertical; r++) {
            mapData.mapData.objects[`${r}-${room.wallCol}`] = "brick";
        }

        // 모서리 블록 (wallRow와 wallCol 교차점)
        mapData.mapData.objects[`${room.wallRow}-${room.wallCol}`] = "brick";

        // 입구 안내 표지판 (입구 옆에 배치, 입구 막지 않도록!)
        const signRow = isNorth ? room.wallRow + 1 : room.wallRow - 1;
        const signCol = room.entranceCol + 2; // 입구 옆에 배치
        if (signRow >= 0 && signRow < ROWS && signCol < COLS) {
            mapData.mapData.objects[`${signRow}-${signCol}`] = "sign";
            mapData.mapData.objectConfigs[`${signRow}-${signCol}`] = {
                message: `🚪 ${room.name}\n\n퀴즈가 숨겨져 있어요!`,
                size: 1
            };
        }

        // 랜덤 퀴즈 위치
        const quizIndex = Math.floor(Math.random() * room.objectPositions.length);

        // 오브젝트 배치
        room.objectPositions.forEach((pos, idx) => {
            const objType = INTERACTIVE_OBJECTS[idx % INTERACTIVE_OBJECTS.length];
            mapData.mapData.objects[`${pos.row}-${pos.col}`] = objType;

            if (idx === quizIndex) {
                mapData.mapData.objectConfigs[`${pos.row}-${pos.col}`] = {
                    message: `🎯 퀴즈 발견!\n\n[${room.name} 문제]\n${quiz.question}\n\n정답을 맞춰보세요!`,
                    size: 1
                };
            } else {
                mapData.mapData.objectConfigs[`${pos.row}-${pos.col}`] = {
                    message: BLANK_MESSAGES[idx % BLANK_MESSAGES.length],
                    size: 1
                };
            }
        });
    }

    // 4. 최종 보물방 (상단 중앙에 배치 - 시작점과 겹치지 않게!)
    const finalPassword = quizzes.slice(0, numQuizzes).map(q => q.answer).join('');

    // 최종방: 상단 중앙 (row 2-6, col 20-30)
    const finalStartRow = 2;
    const finalEndRow = 6;
    const finalStartCol = 20;
    const finalEndCol = 30;
    const finalWallRow = 7;
    const finalEntranceCol = 25;

    mapData.mapData.spaces.push({
        id: "space-final",
        name: "👑 최종 보물방",
        description: "모든 정답 조합 필요!",
        color: "#FFD54F",
        colorId: "gold",
        cellCount: (finalEndRow - finalStartRow + 1) * (finalEndCol - finalStartCol + 1),
        center: { row: 4, col: 25 },
        isPasswordProtected: true,
        password: finalPassword
    });

    // 최종 방 셀
    for (let r = finalStartRow; r <= finalEndRow; r++) {
        for (let c = finalStartCol; c <= finalEndCol; c++) {
            mapData.mapData.cells[`${r}-${c}`] = "space-final";
        }
    }

    // 최종 방 벽 (하단만, 좌우상단은 맵 가장자리와 이어짐)
    for (let c = finalStartCol; c <= finalEndCol; c++) {
        if (c !== finalEntranceCol) {
            mapData.mapData.objects[`${finalWallRow}-${c}`] = "fence";
        }
    }
    // 좌우 벽
    for (let r = finalStartRow; r <= finalWallRow; r++) {
        mapData.mapData.objects[`${r}-${finalStartCol - 1}`] = "fence";
        mapData.mapData.objects[`${r}-${finalEndCol + 1}`] = "fence";
    }
    // 상단 벽
    if (finalStartRow > 0) {
        for (let c = finalStartCol - 1; c <= finalEndCol + 1; c++) {
            mapData.mapData.objects[`${finalStartRow - 1}-${c}`] = "fence";
        }
    }

    // 최종 보물
    mapData.mapData.objects[`4-25`] = "tree";
    mapData.mapData.objectConfigs[`4-25`] = {
        message: `🏆 축하합니다!\n\n"${mapName}" 완료!`,
        size: 1
    };

    // 최종 입구 안내 (입구 옆에 배치!)
    mapData.mapData.objects[`8-27`] = "sign";
    mapData.mapData.objectConfigs[`8-27`] = {
        message: `👑 [최종 보물방]\n\n🔐 비밀번호: 각 방 퀴즈 정답 조합\n필요한 정답: ${numQuizzes}개`,
        size: 1
    };

    return mapData;
}
