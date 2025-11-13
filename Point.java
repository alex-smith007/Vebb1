public class Point {
    private double x;
    private double y;
    private double r;
    private boolean hit;
    private long timestamp;

    public Point(double x, double y, double r) {
        this.x = x;
        this.y = y;
        this.r = r;
    }

    public double getY() {
        return this.y;
    }

    public double getX() {
        return this.x;
    }

    public double getR() {
        return this.r;
    }

    public boolean isHit() {
        return this.hit;
    }

    public long getTimestamp() {
        return this.timestamp;
    }

    public void setX(double x) {
        this.x = x;
    }

    public void setY(double y) {
        this.y = y;
    }

    public void setR(double r) {
        this.r = r;
    }

    public void setHit(boolean hit) {
        this.hit = hit;
    }

    public void setTimestamp(long timestamp) {
        this.timestamp = timestamp;
    }
}
