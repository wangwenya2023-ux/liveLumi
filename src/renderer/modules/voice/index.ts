/**
 * 语音模块入口（预留）
 * 将在第二阶段实现 ASR（语音识别）和 TTS（语音合成）
 */

/** ASR 语音识别接口 */
export interface IASRService {
  /** 开始录音 */
  startRecording(): Promise<void>
  /** 停止录音并获取识别结果 */
  stopRecording(): Promise<string>
  /** 是否正在录音 */
  isRecording(): boolean
}

/** TTS 语音合成接口 */
export interface ITTSService {
  /** 文本转语音并播放 */
  speak(text: string): Promise<void>
  /** 停止播放 */
  stop(): void
  /** 设置声音风格 */
  setVoiceStyle(style: string): void
  /** 设置音量 */
  setVolume(volume: number): void
}

export default {}
