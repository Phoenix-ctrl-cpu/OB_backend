export interface LoggerConfig {
  logger: {
    handler: {
      console: {
        level: string;
        format: string;
        colorize: { all: boolean; colors: { [key: string]: string } };
      };
      file: {
        level: string;
        dirname: string;
        filename: string;
        extension: string;
        zippedArchive: boolean;
        maxSize: string;
      }[];
      formatter?: string;
    };
  };
}
