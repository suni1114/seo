# Repository Guidelines

## required instructions

- 항상 cli의 모든 응답은 `한국어`를 사용하여 답변합니다.
- 서비스는 한국어 전용으로 제공하며, 모든 UI 문자열은 한국어로 직접 작성합니다.
- 패키지 매니저는 **pnpm**을 사용합니다. (npm, yarn 사용 금지)
- 코드 작성이 끝나면 항상 `pnpm build` 를 통해 에러가 발생했는지 확인하고, 에러가 발생하면 내용을 분석하여 수정합니다.
- 코드 작성 후에는 반드시 `pnpm lint`와 `pnpm knip`를 실행하여 코드 품질과 사용하지 않는 코드를 검사하고, 문제가 발견되면 즉시 수정합니다.

## 프로젝트 구조 & 모듈 구성

- `src/app`: Next.js 라우트, 레이아웃, 서버 컴포넌트. **page에서는 hook을 사용하지 않고, template만 렌더링합니다.**
- `src/components`: 아토믹 패턴 레이어(atomic/molecule/organism/template)로 구성된 공유 React 컴포넌트. 모든 컴포넌트는 Tailwind CSS를 사용하여 직접 구현합니다.
- `src/features`: 도메인별 기능 모듈. 각 feature는 `api/`, `service/`, `hooks/`, `types/` 하위 폴더로 구성합니다.
  - 예시: `src/features/auth/api/`, `src/features/auth/service/`, `src/features/auth/hooks/`
- `src/contexts`: React Context Provider 모듈.
- `src/types`: 에디터 상태를 예측 가능하게 유지하는 중앙 TypeScript 정의.
- `public`: 샘플 배너나 내보낸 텍스처 같은 정적 에셋.
- `tailwind.config`, `postcss.config.mjs`는 Tailwind 토큰 구성을 위해 루트에 위치합니다.

# 공통 UI 패키지 우선 사용 규칙 (필수)

UI 컴포넌트가 필요할 때는 **반드시 `packages/ui` (`@dorothy/ui`)에서 먼저 찾아 사용**한다. 앱 단(`apps/web/src/components`)에서 raw `<button>`, `<input>` 등을 Tailwind로 직접 스타일링해 새로 만들지 않는다.

## 진행 프로세스

1. **공통 UI에서 검색**
   - `packages/ui/src/atoms/`, `molecules/`, `organisms/` 하위에 사용할 수 있는 컴포넌트가 있는지 먼저 확인한다.
   - 있으면 import해서 사용한다. (예: `import { Button } from '@dorothy/ui/atoms/button/Button'`)
   - 디자인 톤이 다르면 컴포넌트의 `className` props로 보완하되, 컴포넌트 자체는 공통 컴포넌트를 사용한다.


# 컴포넌트 레이어 컨벤션

전반적인 프로젝트는 아토믹패턴을 적용해서 사용한다.

1. **Atom 컴포넌트 원칙**
   - 모든 기본 UI 컴포넌트는 `src/components/atoms` 폴더에 위치한다.
   - 각 atom 디렉터리(`atoms/button`, `atoms/input` 등)는 Tailwind CSS만을 사용하여 직접 구현한다.
   - 외부 UI 라이브러리(shadcn, radix-ui 등)를 사용하지 않고, 모든 컴포넌트를 최소 단위부터 직접 개발한다.
   - 각 atom은 단일 컴포넌트와 해당 Props만 export한다.
   - 필요한 스타일/동작 조정은 atom에서 처리하고, 상위 레이어는 atom을 그대로 사용한다.
2. **Organism/Molecule 분해**
   - 복잡한 Organism은 전용 폴더(예: `organisms/right-sidebar`, `organisms/canvas`)를 만들고, 내부에서 패널/컴포넌트/훅/유틸 단위로 분리한다.
   - Molecule도 동일하게 폴더(`molecules/font-select`, `molecules/layer-panel`)를 두고 하위 컴포넌트·훅을 배치한다.
3. **Template 규칙**
   - Template은 여러 Organism을 조합해 최종 레이아웃만 담당하고, 실제 데이터는 Page에서 주입한다.
   - `src/components/templates/*` 경로에 배치한다.
4. **계층 참조 규칙**
   - Molecule은 atom을 통해서만 UI 요소를 사용한다.
   - Organism/Template은 molecule(필요 시 atom)을 통해서만 UI 요소를 사용한다.
   - Template은 Organism을 통해서만 조립하며, Page는 Template을 통해 화면을 완성한다.
5. **폴더/파일 구조**
   - `src/components` 하위 폴더는 kebab-case, 컴포넌트 파일은 PascalCase를 유지한다.
   - "1 파일 1 컴포넌트" 원칙을 지키고, 컴포넌트 정의부보다 위쪽에 Props 타입을 선언한다.
   - **타입 정의 분리 (전역 규칙)**: 모든 컴포넌트(Atom, Molecule, Organism, Template)의 타입 정의는 해당 컴포넌트 폴더 내 `types/` 디렉터리에 `{ComponentName}Types.ts` 형식으로 분리한다.
     - 예시: `atoms/button/types/ButtonTypes.ts`, `molecules/property-input/types/PropertyInputTypes.ts`, `organisms/editor-canvas/types/EditorCanvasTypes.ts`
6. **재사용/확장**
   - 유사 컴포넌트는 동일 폴더로 묶고 공통 로직은 atom/molecule 단에서 재사용한다.
   - 모든 상태/이벤트/파싱/계산/부수효과 등 기능 로직은 반드시 해당 컴포넌트 폴더 하위 `hooks/`로 분리한다.
   - UI 파일은 JSX 조립과 스타일, props 전달만 담당하며 `useState/useEffect/useMemo/useCallback/useRef` 등의 훅은 사용하지 않는다.
   - 필요한 훅은 `hooks/useXxx.ts`로 만들고 UI 파일은 해당 훅만 호출해 렌더링한다.

## API 호출 컨벤션

### 폴더 구조

- `src/lib/api/`: 공통 API 유틸리티
  - `apiClient.ts`: axios 인스턴스 (인터셉터, 인증 토큰 자동 주입, 401 처리 포함)
  - `apiEndpoints.ts`: API 엔드포인트 상수 정의
- `src/features/{domain}/api/`: 도메인별 API 호출 함수
- `src/features/{domain}/service/`: 비즈니스 로직 및 API 래핑 서비스
- `src/features/{domain}/hooks/`: React Query 훅 (useQuery, useMutation) - **`use{Name}Feature` 패턴 사용**
- `src/features/{domain}/types/`: API 요청/응답 타입 정의

### 레이어 구조 및 호출 흐름

```
Component → Hook (useQuery/useMutation) → Service → API → apiClient
```

1. **API 레이어** (`api/`): axios를 사용한 순수 HTTP 호출 함수
   ```typescript
   // features/credits/api/creditsApi.ts
   import apiClient from '@/lib/api/apiClient';
   import { API_ENDPOINTS } from '@/lib/api/apiEndpoints';

   export const creditsApi = {
     getBalance: async (): Promise<CreditsBalanceResponse> => {
       const response = await apiClient.get(API_ENDPOINTS.CREDITS.BALANCE);
       return response.data;
     },
   };
   ```

2. **Service 레이어** (`service/`): API를 래핑하고 비즈니스 로직 추가
   ```typescript
   // features/credits/service/creditsService.ts
   import { creditsApi } from '../api/creditsApi';

   export const creditsService = {
     getBalance: () => creditsApi.getBalance(),
   };
   ```

3. **Hook 레이어** (`hooks/`): React Query를 사용한 상태 관리
   ```typescript
   // features/credits/hooks/useCreditsBalanceFeature.ts
   import { useQuery } from '@tanstack/react-query';
   import { creditsService } from '../service/creditsService';

   export function useCreditsBalanceFeature() {
     return useQuery({
       queryKey: ['credits', 'balance'],
       queryFn: creditsService.getBalance,
     });
   }
   ```

### Feature Hook 네이밍 규칙

- `src/features/{domain}/hooks/` 내의 hook은 **`use{Name}Feature`** 패턴 사용
- 예시: `useAuthFeature`, `useCreditsBalanceFeature`, `useProductDetailFeature`
- UI hook (`src/components/*/hooks/`)과 명확히 구분하기 위함
- UI hook은 기존 `use{Name}` 패턴 유지 (예: `useEditorLayout`, `useNewDesignForm`)

### 엔드포인트 관리

- 모든 API 엔드포인트는 `src/lib/api/apiEndpoints.ts`에 상수로 정의
- 도메인별로 그룹화하여 관리
  ```typescript
  export const API_ENDPOINTS = {
    CREDITS: {
      BALANCE: '/api/v1/credits/balance',
    },
    AUTH: {
      LOGIN: '/api/v1/auth/login',
      LOGOUT: '/api/v1/auth/logout',
    },
  } as const;
  ```

### 타입 정의 규칙

- API 응답 타입은 `{Domain}Types.ts` 파일에 정의
- 응답 타입명은 `{Action}{Domain}Response` 형식 (예: `CreditsBalanceResponse`)
- 요청 타입명은 `{Action}{Domain}Request` 형식 (예: `CreateUserRequest`)

## 폼 유효성 검사 컨벤션

### 사용 라이브러리

- `react-hook-form`: 폼 상태 관리
- `zod`: 스키마 기반 유효성 검사
- `@hookform/resolvers`: zod와 react-hook-form 연동

### 구조 및 위치

```
organisms/{feature}/
├── types/{Feature}Types.ts    ← zod 스키마 정의
├── hooks/use{Feature}Form.ts  ← react-hook-form 훅, 검사 실행
└── {Feature}Form.tsx          ← 에러 메시지 표시
```

### 스키마 정의 (types/)

- zod 스키마는 해당 컴포넌트의 `types/` 폴더에 정의
- 에러 메시지는 한국어 리터럴로 직접 작성
  ```typescript
  // organisms/new-design/types/NewDesignTypes.ts
  import { z } from 'zod';

  export const newDesignFormSchema = z.object({
    productName: z.string().min(1, '상품명을 입력해주세요'),
    images: z.array(z.custom<ImageItem>()).min(1, '상품 이미지를 1개 이상 업로드해주세요'),
    category: z.enum(CATEGORIES, { message: '카테고리를 선택해주세요' }),
  });

  export type NewDesignFormData = z.infer<typeof newDesignFormSchema>;
  ```

### 검사 실행 (hooks/)

- `useForm`에 `zodResolver`를 연결하여 검사 실행
- `mode: 'onSubmit'`으로 제출 시점에 검사
  ```typescript
  // organisms/new-design/hooks/useNewDesignForm.ts
  import { useForm } from 'react-hook-form';
  import { zodResolver } from '@hookform/resolvers/zod';
  import { newDesignFormSchema } from '../types/NewDesignTypes';

  export function useNewDesignForm() {
    const {
      watch,
      setValue,
      handleSubmit,
      formState: { errors },
    } = useForm<NewDesignFormData>({
      resolver: zodResolver(newDesignFormSchema),
      mode: 'onSubmit',
    });
    // ...
  }
  ```

### 에러 표시 (UI)

- `FormLabel` 컴포넌트의 `isRequired` prop으로 필수 표시 (`*`)
- 에러 시 입력 필드에 빨간색 테두리, 하단에 에러 메시지 표시
  ```tsx
  <FormLabel isRequired>상품명</FormLabel>
  <input className={errors.productName ? 'border-red-500' : 'border-gray-200'} />
  {errors.productName && (
    <p className="text-red-500 text-xs">{errors.productName.message}</p>
  )}
  ```

## 코딩 스타일 & 네이밍 컨벤션

- TypeScript + 엄격 null 안전; `src/types`에 명시적 인터페이스를 선호합니다.
- 함수형 React 컴포넌트와 훅 사용; 클래스 컴포넌트는 지양합니다.
- Tailwind CSS 유틸리티 사용—커스텀 클래스는 `src/app/globals.css`에 함께 배치합니다.
- 훅/스토어 셀렉터는 camelCase를 사용합니다.
- **index.ts 사용 금지**: re-export용 `index.ts` 파일을 생성하지 않습니다. 모든 import는 실제 파일 경로를 직접 명시합니다. (예: `@/hooks/auth/useAuth` O, `@/lib/auth` X)

## 반응형 Breakpoint 규칙

- 프로젝트는 2단계 반응형을 사용합니다: **모바일**(640px 미만)과 **PC**(640px 이상).
- Tailwind 기본 breakpoint 중 `sm:` (640px)만 사용합니다.
- `md:`, `lg:`, `xl:`, `2xl:` 등 다른 breakpoint는 사용하지 않습니다.
- 기본 스타일은 모바일 기준, `sm:` prefix로 PC 스타일을 적용합니다 (Mobile-first).
- **예외**: 랜딩 페이지(`src/components/organisms/landing/`)는 이 규칙의 적용 대상이 아닙니다.