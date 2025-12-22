# 그라운드 카드 맵 JSON 구조

그라운드 카드 플랫폼에서 사용하는 맵 데이터 형식입니다.

## 기본 구조

```json
{
  "version": "1.0",
  "exportedAt": "2025-12-22T07:36:59.010Z",
  "mapData": {
    "cells": { ... },
    "objects": { ... },
    "objectConfigs": { ... },
    "spaces": [ ... ],
    "defaultSpaceId": "space-start",
    "backgroundColor": "linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)",
    "backgroundId": "sky",
    "gridSize": { "rows": 28, "cols": 50 }
  }
}
```

---

## 맵 크기

| 항목 | 값 | 설명 |
|------|-----|------|
| rows | 28 | 세로 행 수 |
| cols | 50 | 가로 열 수 |
| 총 셀 수 | 1,400 | 28 × 50 |

---

## cells (셀 매핑)

각 셀이 어떤 공간(space)에 속하는지 정의합니다.

```json
"cells": {
  "row-col": "space-id",
  "0-0": "space-start",
  "13-25": "space-room-1",
  "14-11": null  // null = 어느 공간에도 속하지 않음
}
```

- **키 형식**: `"row-col"` (예: `"13-25"` = 13행 25열)
- **값**: space ID 문자열 또는 `null`

> [!IMPORTANT]
> **모든 셀(1400개)이 반드시 어떤 space에 할당되어야 합니다!**
> 할당되지 않은 셀은 흰색으로 표시되며 접근이 불가능합니다.
> 맵 생성 시 먼저 기본 space로 모든 셀을 채운 후, 특정 영역을 덮어쓰는 방식을 권장합니다.

---

## objects (오브젝트 배치)

맵에 배치된 오브젝트 목록입니다.

```json
"objects": {
  "row-col": "object-type",
  "0-12": "brick",
  "12-11": "sign",
  "13-45": "tree"
}
```

### 사용 가능한 오브젝트 타입

| 타입 | 설명 | 충돌 |
|------|------|------|
| `brick` | 벽돌 벽 | ✅ 통과 불가 |
| `sign` | 안내판/표지판 | ❌ 통과 가능 |
| `tree` | 나무 | ✅ 통과 불가 |
| `flower` | 꽃 | ❌ 통과 가능 |
| `fence` | 울타리 | ✅ 통과 불가 |
| `flag` | 깃발 | ❌ 통과 가능 |
| `chest` | 보물상자 | ❌ 통과 가능 |
| `rock` | 바위 | ✅ 통과 불가 |

---

## objectConfigs (오브젝트 설정)

특정 오브젝트의 추가 설정 (메시지, 크기 등).

```json
"objectConfigs": {
  "12-11": {
    "message": "[알림] 다음 방으로 가려면 퀴즈를 푸세요!\n\n문제: 대한민국의 수도는?",
    "size": 1
  },
  "13-45": {
    "message": "축하합니다! 보물을 찾았습니다!",
    "size": 2
  }
}
```

### 속성 설명

| 속성 | 타입 | 설명 |
|------|------|------|
| `message` | string | 클릭 시 표시할 메시지 (줄바꿈: `\n`) |
| `size` | number | 표시 크기 (1=소, 2=중, 3=대) |
| `isPasswordProtected` | boolean | 비밀번호 보호 여부 |
| `password` | string | 비밀번호 |

---

## spaces (공간 정의)

맵 내 구역(공간) 목록입니다.

```json
"spaces": [
  {
    "id": "space-start",
    "name": "시작 광장",
    "description": "도전이 시작되는 곳입니다.",
    "color": "#F5F5F5",
    "colorId": "gray",
    "cellCount": 363,
    "center": { "row": 13, "col": 6 },
    "isPasswordProtected": false,
    "password": ""
  }
]
```

### Space 속성

| 속성 | 설명 |
|------|------|
| `id` | 공간 고유 ID |
| `name` | 공간 이름 |
| `description` | 공간 설명 |
| `color` | 배경 색상 (hex) |
| `colorId` | 색상 ID (gray, yellow, green, purple, orange, blue, pink) |
| `cellCount` | 셀 개수 |
| `center` | 중심 좌표 `{row, col}` |
| `isPasswordProtected` | 비밀번호 보호 여부 |
| `password` | 입장 비밀번호 |

---

## 좌표 시스템

```
     0   1   2  ...  49  (col)
   ┌───┬───┬───     ───┐
 0 │   │   │   ...    │
   ├───┼───┼───     ───┤
 1 │   │   │   ...    │
   ...
27 │   │   │   ...    │
   └───┴───┴───     ───┘
(row)
```

- **row**: 세로 (0~27)
- **col**: 가로 (0~49)
- **형식**: `"row-col"` (예: `"13-25"`)

---

## 맵 생성 시 주의사항

### 1. 모든 셀은 반드시 공간에 할당

> [!CAUTION]
> 할당되지 않은 셀 = 흰색 블럭 = 접근 불가!

```javascript
// 먼저 모든 셀을 기본 공간으로 채우기
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    cells[`${r}-${c}`] = "space-center";
  }
}
// 그다음 특정 영역 덮어쓰기
```

### 2. 공간은 서로 인접해야 함

- 같은 공간의 셀들이 분리되면 오류 발생
- 방을 중앙에 배치하면 주변 공간이 2개로 나뉠 수 있음

### 3. 입구를 막지 않기

> [!WARNING]
> 표지판/오브젝트를 입구 정중앙에 배치하면 이동 불가!

```javascript
// ❌ 잘못된 예
objects[`${entranceRow}-${entranceCol}`] = "sign";

// ✅ 올바른 예 - 입구 옆에 배치
objects[`${entranceRow}-${entranceCol + 2}`] = "sign";
```

### 4. 벽과 모서리 처리

```javascript
// 가로벽과 세로벽이 만나는 모서리를 놓치지 않기
objects[`${wallRow}-${wallCol}`] = "brick"; // 모서리 블록
```

### 5. 시작점(defaultSpaceId) 확인

- 시작점 `center`가 비밀번호 보호된 공간에 있으면 갇힘
- 시작점은 반드시 `isPasswordProtected: false` 공간에 위치

---

## 테마별 제한

| 테마 | 최대 문제 수 | 비고 |
|------|-------------|------|
| 문제 달리기 | 6 | 직선 레이아웃 |
| 보물찾기 | 4 | 4개 모서리 방 |

