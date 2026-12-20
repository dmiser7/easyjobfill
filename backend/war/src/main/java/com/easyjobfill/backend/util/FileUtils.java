package com.easyjobfill.backend.util;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

public class FileUtils {

    /**
     * Create a new File Input Stream.
     * @param file The file to create the File Input Stream with
     * @return The File Input Stream or null if an error occurred
     */
    public static InputStream createFileInputStream(File file) {
        try {
            return new FileInputStream(file);
        } catch (FileNotFoundException e) {
            e.printStackTrace();
        }
        return null;
    }

    /**
     * File info utilities
     */
    public static final class InfoUtils {

        /*
            Note: #getNumberOfLinesInFileFastMethod is about 100ms faster for every 300,000 lines.
         */

        public static long getNumberOfLinesInFile(String filePath, boolean discludeEmptyLines) throws IOException {
            long lines = 0;
            try (BufferedReader bufferedReader = new BufferedReader(new FileReader(filePath))) {
                String line;
                while ((line = bufferedReader.readLine()) != null) {
                    if (!discludeEmptyLines || !line.trim().equals("")) {
                        lines++;
                    }
                }
            }
            return lines;
        }

        public static long getNumberOfLinesInFileFastMethod(String filePath) throws IOException {
            Path path = Paths.get(filePath);
            return Files.lines(path).count();
        }

        public static boolean isFileEmpty(String filePath) throws IOException {
            long numLines = getNumberOfLinesInFileFastMethod(filePath);
            // No need to check if numLines = 1 and if the line is empty because the system always considers a file
            // with no characters, like brand-new files, to have 0 lines.
            return numLines == 0;
        }

    }

    /**
     * File write utilities
     */
    public static final class WriteUtils {

        /**
         * Write a single line to a file. See {@link #writeLinesToFile(String[], String, boolean)}.
         */
        public static void writeLineToFile(String line, String filePath) throws IOException {
            writeLinesToFile(new String[] { line }, filePath, false);
        }

        /**
         * Write a single line to a file. See {@link #writeLinesToFile(String[], String, boolean)}.
         */
        public static void writeLineToFile(String line, String filePath, boolean append) throws IOException {
            writeLinesToFile(new String[] { line }, filePath, append);
        }

        /**
         * Write a single line to a file. See {@link #writeLinesToFile(String[], String, boolean)}.
         */
        public static void writeLineToFile(String line, String filePath, boolean append, boolean readFileBeforeAppendingForFormatting) throws IOException {
            writeLinesToFile(new String[] { line }, filePath, append, readFileBeforeAppendingForFormatting);
        }

        /**
         * See {@link #writeLinesToFile(String[], String, boolean, boolean)}.
         */
        public static void writeLinesToFile(String[] lines, String filePath, boolean append) throws IOException {
            writeLinesToFile(lines, filePath, append, false);
        }

        /**
         * Write the given set of lines to a file.
         * @param readFileBeforeAppendingForFormatting Set this too false to read the entire file before appending to it.
         *                                             This will be necessary if the file has no content as appending to an
         *                                             empty file will leave a blank line at the beginning. Set to true if
         *                                             you are sure the file you are appending to has content. (Only
         *                                             applies when append is set to true. Note: Takes about 84ms to read
         *                                             a 200,000 line file.)
         * @throws IOException If writing failed for any reason.
         */
        public static void writeLinesToFile(String[] lines, String filePath, boolean append, boolean readFileBeforeAppendingForFormatting) throws IOException {
            FileWriter fileWriter = new FileWriter(filePath, append);
            boolean shouldAppend = append;
            if (append && readFileBeforeAppendingForFormatting) {
                shouldAppend = !InfoUtils.isFileEmpty(filePath);
            }
            try {
                int count = 0;
                for (String line : lines) {
                    if (count == 0 && !shouldAppend) {
                        fileWriter.write(line);
                        count++;
                    } else {
                        // Need to add a newline if append is enabled because if not, the first line from the array will
                        // be written at the end of the last line in the file.
                        fileWriter.write("\n" + line);
                    }

                }
            } finally {
                fileWriter.close();
            }
        }

    }

}
