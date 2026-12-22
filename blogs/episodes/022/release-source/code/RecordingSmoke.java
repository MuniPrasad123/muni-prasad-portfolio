import java.nio.file.Path;
import jdk.jfr.Event;
import jdk.jfr.Name;
import jdk.jfr.Recording;
import jdk.jfr.consumer.RecordingFile;

public class RecordingSmoke {
    private static final String EVENT = "portfolio.SyntheticRequest";

    @Name(EVENT)
    static class SyntheticRequest extends Event {
        int orderCount;
    }

    public static void main(String[] args) throws Exception {
        Path output = Path.of(args[0]);
        try (Recording recording = new Recording()) {
            recording.enable(EVENT);
            recording.start();
            SyntheticRequest event = new SyntheticRequest();
            event.orderCount = 3;
            event.commit();
            recording.stop();
            recording.dump(output);
        }
        var events = RecordingFile.readAllEvents(output).stream()
            .filter(event -> event.getEventType().getName().equals(EVENT))
            .toList();
        if (events.size() != 1 || events.getFirst().getInt("orderCount") != 3) {
            throw new AssertionError("Unexpected synthetic request event data");
        }
        System.out.println("PASS: one synthetic request event, orderCount=3");
    }
}
