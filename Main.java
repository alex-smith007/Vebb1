import com.fastcgi.FCGIInterface;
import java.util.Iterator;

public class Main {
    public Main() {
    }

    public static void main(String[] args) {
        AreaCheckFCGIApplication app = new AreaCheckFCGIApplication();
        FCGIInterface fcgi = new FCGIInterface();
        System.err.println("Сервер запущен...");

        while(true) {
            while(true) {
                try {
                    int acceptResult = fcgi.FCGIaccept();
                    if (acceptResult != 0) {
                        System.err.println("FCGIaccept failed: " + acceptResult);
                        Thread.sleep(1000L);
                    } else {
                        System.err.println("=== НОВЫЙ ЗАПРОС ===");
                        if (FCGIInterface.request != null && FCGIInterface.request.params != null) {
                            System.err.println("Параметры в request:");
                            Iterator var4 = FCGIInterface.request.params.stringPropertyNames().iterator();

                            while(var4.hasNext()) {
                                String key = (String)var4.next();
                                System.err.println("  " + key + " = " + FCGIInterface.request.params.getProperty(key));
                            }
                        } else {
                            System.err.println("request или params = null!");
                        }

                        app.processRequest();
                    }
                } catch (Exception var6) {
                    Exception e = var6;
                    System.err.println("Ошибка в main: " + e.getMessage());
                    e.printStackTrace();
                }
            }
        }
    }
}
