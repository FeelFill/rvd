import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  // 콘솔 '앱 등록'의 appName과 똑같아야 해요. 한 번 등록하면 바꿀 수 없어요. (intoss://rvd-savings)
  appName: 'rvd-savings',
  // '내 사진 고르기'(앨범에서 사진 고르기)에만 써요.
  permissions: [{ name: 'photos', access: 'read' }],
  navigationBar: {
    withTitle: true, // 콘솔에 등록한 로고·국문 이름을 그대로 보여 줘요(자체 로고 추가 금지)
    withBackButton: false, // 한 화면 앱이라 뒤로가기 버튼은 두지 않아요
    withHomeButton: false,
    theme: 'light',
  },
  webView: {
    pullToRefreshEnabled: false,
    allowsBackForwardNavigationGestures: false,
    mediaPlaybackRequiresUserAction: true,
    bounces: false,
    overScrollMode: 'never',
  },
  webBundleDir: 'dist',
});
