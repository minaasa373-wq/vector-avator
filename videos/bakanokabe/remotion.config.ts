import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);

// REMOTION_BROWSER：使うブラウザ（Remotion がブラウザをダウンロードできない環境用。未設定なら Remotion の既定）
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
