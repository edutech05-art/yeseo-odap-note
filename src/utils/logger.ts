/** 로그 레벨 타입 */
type LogLevel = 'info' | 'warn' | 'error' | 'debug';

const LOG_COLORS: Record<LogLevel, string> = {
  info: '\x1b[36m',
  warn: '\x1b[33m',
  error: '\x1b[31m',
  debug: '\x1b[35m',
};
const RESET = '\x1b[0m';

/**
 * 애플리케이션 전역 로거
 */
const logger = {
  /** 일반 정보 로그 */
  info: (message: string, ...args: unknown[]) => {
    if (process.env.NODE_ENV !== 'test') {
      process.stdout.write(`${LOG_COLORS.info}[INFO]${RESET} ${message} ${args.length ? JSON.stringify(args) : ''}\n`);
    }
  },
  /** 경고 로그 */
  warn: (message: string, ...args: unknown[]) => {
    if (process.env.NODE_ENV !== 'test') {
      process.stdout.write(`${LOG_COLORS.warn}[WARN]${RESET} ${message} ${args.length ? JSON.stringify(args) : ''}\n`);
    }
  },
  /** 에러 로그 */
  error: (message: string, ...args: unknown[]) => {
    process.stderr.write(`${LOG_COLORS.error}[ERROR]${RESET} ${message} ${args.length ? JSON.stringify(args) : ''}\n`);
  },
  /** 디버그 로그 (개발 환경 전용) */
  debug: (message: string, ...args: unknown[]) => {
    if (process.env.NODE_ENV === 'development') {
      process.stdout.write(`${LOG_COLORS.debug}[DEBUG]${RESET} ${message} ${args.length ? JSON.stringify(args) : ''}\n`);
    }
  },
};

export default logger;
