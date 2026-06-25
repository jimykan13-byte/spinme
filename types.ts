export interface WheelItem {
  id: string;
  name: string;
  color: string;
  weight: number;
}

export interface WheelConfig {
  items: WheelItem[];
  // Wheel Customization
  wheelSize: number; // 1-100 scale or pixel
  borderStyle: string;
  centerButtonStyle: string;
  centerButtonSize: number;
  centerButtonColor: string;
  backgroundTheme: 'light' | 'dark' | 'colorful';
  textSize: number;
  appTitle: string;
  appLogoIcon: string;
  appLogoImage: string;
  appLogoColor: string;
  appTitleColorType: 'solid' | 'gradient';
  appTitleColor1: string;
  appTitleColor2: string;
  pointerColor: string;
  backgroundType: 'preset' | 'solid' | 'gradient' | 'image';
  backgroundColor1: string;
  backgroundColor2: string;
  backgroundImageUrl: string;
  backgroundImageOpacity?: number;
  
  // Spin Settings
  spinDuration: number; // ms
  soundEnabled: boolean;
  clickSound: string;
  victorySound: string;
  confettiEnabled: boolean;
  delayBeforeResult: number; // ms
  spinButtonText: string;
  spinButtonImage?: string;
  winnerMessage: string;

  // Reward Logic
  removeWinner: boolean; // if true, item is removed after winning
}
