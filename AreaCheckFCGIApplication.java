import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintStream;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Properties;

public class AreaCheckFCGIApplication {
    private List<Point> results = new ArrayList();
    private final HtmlResponseBuilder htmlBuilder = new HtmlResponseBuilder();

    public AreaCheckFCGIApplication() {
    }

    public void processRequest() {
        long startTime = System.currentTimeMillis();

        try {
            Properties postParams = this.readPostParameters();
            System.err.println("===POST ПАРАМЕТРЫ ===");
            Iterator var4 = postParams.stringPropertyNames().iterator();

            while(var4.hasNext()) {
                String key = (String)var4.next();
                System.err.println("  " + key + " = '" + postParams.getProperty(key) + "'");
            }

            Point point = this.parseAndValidateParameters(postParams);
            if (point != null) {
                boolean hit = this.checkPointInArea(point.getX(), point.getY(), point.getR());
                point.setHit(hit);
                point.setTimestamp(System.currentTimeMillis());
                this.results.add(point);
                String jsonResponse = this.htmlBuilder.buildJsonResponse(point, System.currentTimeMillis() - startTime);
                this.sendJsonResponse(jsonResponse);
            } else {
                this.sendErrorResponse("Invalid parameters");
            }
        } catch (Exception var10) {
            Exception e = var10;
            System.err.println("ОШИБКА в processRequest: " + e.getMessage());
            e.printStackTrace();
            this.sendErrorResponse("Internal server error: " + e.getMessage());
        } finally {
            this.closeStreams();
        }

    }

    private Properties readPostParameters() {
        Properties params = new Properties();

        try {
            String contentLengthStr = System.getProperty("CONTENT_LENGTH");
            if (contentLengthStr == null || contentLengthStr.isEmpty()) {
                System.err.println("CONTENT_LENGTH не указан");
                return params;
            }

            int contentLength = Integer.parseInt(contentLengthStr);
            System.err.println("CONTENT_LENGTH: " + contentLength);
            if (contentLength > 0) {
                BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
                char[] buffer = new char[contentLength];
                int bytesRead = reader.read(buffer, 0, contentLength);
                if (bytesRead > 0) {
                    String postData = new String(buffer, 0, bytesRead);
                    System.err.println("RAW POST DATA: '" + postData + "'");
                    String[] pairs = postData.split("&");
                    String[] var9 = pairs;
                    int var10 = pairs.length;

                    for(int var11 = 0; var11 < var10; ++var11) {
                        String pair = var9[var11];
                        String[] keyValue = pair.split("=");
                        if (keyValue.length == 2) {
                            String key = keyValue[0];
                            String value = keyValue[1];
                            params.setProperty(key, value);
                            System.err.println("Добавлен параметр: " + key + " = " + value);
                        }
                    }
                }
            }
        } catch (Exception var16) {
            Exception e = var16;
            System.err.println("Ошибка чтения POST параметров: " + e.getMessage());
        }

        return params;
    }

    private Point parseAndValidateParameters(Properties params) {
        try {
            String xStr = params.getProperty("x");
            String yStr = params.getProperty("y");
            String rStr = params.getProperty("r");
            System.err.println("=== ОСНОВНЫЕ ПАРАМЕТРЫ ===");
            System.err.println("x: '" + xStr + "'");
            System.err.println("y: '" + yStr + "'");
            System.err.println("r: '" + rStr + "'");
            if (xStr != null && yStr != null && rStr != null) {
                xStr = xStr.trim();
                yStr = yStr.trim().replace(',', '.');
                rStr = rStr.trim().replace(',', '.');
                double x = Double.parseDouble(xStr);
                double y = Double.parseDouble(yStr);
                double r = Double.parseDouble(rStr);
                System.err.println("Парсинг чисел: x=" + x + ", y=" + y + ", r=" + r);
                if (!this.isValidX(x)) {
                    System.err.println("ОШИБКА: X невалиден: " + x);
                    return null;
                } else if (!this.isValidY(y)) {
                    System.err.println("ОШИБКА: Y невалиден: " + y);
                    return null;
                } else if (!this.isValidR(r)) {
                    System.err.println("ОШИБКА: R невалиден: " + r);
                    return null;
                } else {
                    System.err.println("Параметры валидны - создаем Point");
                    return new Point(x, y, r);
                }
            } else {
                System.err.println("ОШИБКА: Отсутствуют обязательные параметры");
                return null;
            }
        } catch (NumberFormatException var11) {
            NumberFormatException e = var11;
            System.err.println("ОШИБКА парсинга чисел: " + e.getMessage());
            return null;
        } catch (Exception var12) {
            Exception e = var12;
            System.err.println("ОШИБКА в parseAndValidateParameters: " + e.getMessage());
            return null;
        }
    }

    private boolean checkPointInArea(double x, double y, double r) {
        if (x >= -r/2.0 && x <= 0.0 && y >= 0.0 && y <= r) {
            return true;
        } else if (x >= 0.0 && x <= r && y >= -r/2.0 && y <= 0.0) {
            return y >= (1.0/2.0) * x - r/2.0;
        } else if (x >= 0.0 && x <= r/2.0 && y >= 0 && y <= r/2) {
            return (x * x + y * y) <= (r/2) * (r/2);
        } else {
            return false;
        }
    }

    private boolean isValidX(double x) {return x == -2.0 || x == -1.5 || x == -1.0 || x == -0.5 || x == 0.0 || x == 0.5 || x == 1.0 || x == 1.5 || x == 2.0;}

    private boolean isValidY(double y) {
        return y >= -3.0 && y <= 3.0;
    }

    private boolean isValidR(double r) {return r >= 2.0 && r <= 5.0;}

    private void sendJsonResponse(String json) {
        PrintStream out = System.out;
        out.println("Content-Type: application/json; charset=UTF-8");
        out.println();
        out.println(json);
        out.flush();
        System.err.println("Отправлен JSON ответ: " + json);
    }

    private void sendErrorResponse(String message) {
        String errorJson = this.htmlBuilder.buildErrorResponse(message);
        this.sendJsonResponse(errorJson);
    }

    private void closeStreams() {
        try {
            System.out.close();
            System.err.close();
        } catch (Exception var2) {
        }

    }
}

