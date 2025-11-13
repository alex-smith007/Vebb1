import java.text.SimpleDateFormat;
import java.util.Date;

public class HtmlResponseBuilder {
    public HtmlResponseBuilder() {
    }

    public String buildJsonResponse(Point point, long executionTime) {
        StringBuilder json = new StringBuilder();
        json.append("{");
        json.append("\"success\": true,");
        json.append("\"x\": ").append(point.getX()).append(",");
        json.append("\"y\": ").append(point.getY()).append(",");
        json.append("\"r\": ").append(point.getR()).append(",");
        json.append("\"result\": ").append(point.isHit()).append(",");
        json.append("\"executionTime\": ").append(executionTime).append(",");
        json.append("\"timestamp\": \"").append((new SimpleDateFormat("yyyy-MM-dd HH:mm:ss")).format(new Date())).append("\"");
        json.append("}");
        return json.toString();
    }

    public String buildErrorResponse(String errorMessage) {
        String var10000 = this.escapeJson(errorMessage);
        return "{\"success\": false,\"error\": \"" + var10000 + "\"}";
    }

    private String escapeJson(String text) {
        return text == null ? "" : text.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "\\r").replace("\t", "\\t");
    }
}

