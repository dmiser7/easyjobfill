package com.easyjobfill.backend.util;

import java.text.SimpleDateFormat;
import java.util.Date;

public class Logger {
    public static final String ANSI_RESET = "\u001B[0m";
    public static final String ANSI_BLACK = "\u001B[30m";
    public static final String ANSI_RED = "\u001B[31m";
    public static final String ANSI_GREEN = "\u001B[32m";
    public static final String ANSI_YELLOW = "\u001B[33m";
    public static final String ANSI_BLUE = "\u001B[34m";
    public static final String ANSI_PURPLE = "\u001B[35m";
    public static final String ANSI_CYAN = "\u001B[36m";
    public static final String ANSI_WHITE = "\u001B[37m";
    
    public enum LogType {
        TRACE(ANSI_CYAN),
        DEBUG(ANSI_GREEN),
        INFO(ANSI_WHITE),
        WARNING(ANSI_YELLOW),
        ERROR(ANSI_RED);

        private String color;

        LogType(String color) {
            this.color = color;
        }

        public String getColor() {
            return color;
        }
    }

    private final SimpleDateFormat DATE_FORMAT = new SimpleDateFormat("MM/dd/yyyy hh:mm:ss");
    private Class mClass;

    public Logger(Class pClass) {
        mClass = pClass;
    }

    public void trace(String message, Object... messageArguments) {
        trace(null, null, message, messageArguments);
    }

    public void trace(Class _class, String message, Object... messageArguments) {
        trace(_class, null, message, messageArguments);
    }

    public void trace(Class _class, String dateIso8601, String message, Object... messageArguments) {
        logHelper(LogType.TRACE, _class, dateIso8601, message, messageArguments);
    }

    public void debug(String message, Object... messageArguments) {
        debug(null, null, message, messageArguments);
    }

    public void debug(Class _class, String message, Object... messageArguments) {
        debug(_class, null, message, messageArguments);
    }

    public void debug(Class _class, String dateIso8601, String message, Object... messageArguments) {
        logHelper(LogType.DEBUG, _class, dateIso8601, message, messageArguments);
    }

    public void info(String message, Object... messageArguments) {
        info(null, null, message, messageArguments);
    }

    public void info(Class _class, String message, Object... messageArguments) {
        info(_class, null, message, messageArguments);
    }

    public void info(Class _class, String dateIso8601, String message, Object... messageArguments) {
        logHelper(LogType.INFO, _class, dateIso8601, message, messageArguments);
    }

    public void warn(String message, Object... messageArguments) {
        warn(null, null, message, messageArguments);
    }

    public void warn(Class _class, String message, Object... messageArguments) {
        warn(_class, null, message, messageArguments);
    }

    public void warn(Class _class, String dateIso8601, String message, Object... messageArguments) {
        logHelper(LogType.WARNING, _class, dateIso8601, message, messageArguments);
    }

    public void error(String message, Object... messageArguments) {
        error(null, message, messageArguments);
    }

    public void error(Class _class, String message, Object... messageArguments) {
        error(_class, null, message, messageArguments);
    }

    public void error(Class _class, String dateIso8601, String message, Object... messageArguments) {
        logHelper(LogType.ERROR, _class, dateIso8601, message, messageArguments);
    }

    private void logHelper(LogType logType, Class _class, String dateIso8601, String message, Object... messageArguments) {
        switch (logType) {
            case DEBUG:
                if (false) {
                    return;
                }
        }
        String className = _class == null ? this.mClass.getSimpleName() : _class.getSimpleName();
        String frmtdMesg = message;
        if (messageArguments != null) {
            frmtdMesg = StringUtils.FormatUtils.formatParameterString(message, messageArguments);
        }
        String finalText = logType.getColor() + createBeginningOfLogMessage(dateIso8601) + " " + logType +
                " (" + className + ") " + frmtdMesg + ANSI_RESET;
        System.out.println(finalText);
    }

    private String createBeginningOfLogMessage(String dateIso8601) {
        String begnLogMesg;
        if (dateIso8601 == null) {
            begnLogMesg = DATE_FORMAT.format(new Date());
        } else {
            begnLogMesg = dateIso8601;
        }
        return begnLogMesg;
    }

}
