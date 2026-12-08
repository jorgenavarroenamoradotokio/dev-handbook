package handbook.spring.reservations;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ReservationHttpTests {
    @LocalServerPort
    private int port;

    private final HttpClient client = HttpClient.newHttpClient();

    @Test
    void createsAndReadsReservation() throws Exception {
        var created = client.send(post("A1", "Ada"), HttpResponse.BodyHandlers.ofString());

        assertThat(created.statusCode()).isEqualTo(201);
        assertThat(created.headers().firstValue("location")).contains("/reservations/A1");

        var found = get("A1");
        assertThat(found.statusCode()).isEqualTo(200);
        assertThat(found.body()).contains("Ada");
    }

    @Test
    void rejectsBlankCustomer() throws Exception {
        var response = client.send(post("A2", ""), HttpResponse.BodyHandlers.ofString());

        assertThat(response.statusCode()).isEqualTo(400);
        assertThat(get("A2").statusCode()).isEqualTo(404);
    }

    @Test
    void returnsNotFoundForUnreservedSeat() throws Exception {
        assertThat(get("B1").statusCode()).isEqualTo(404);
    }

    @Test
    void acceptsOnlyOneConcurrentReservationForTheSameSeat() throws Exception {
        var first = client.sendAsync(post("C1", "Ada"), HttpResponse.BodyHandlers.ofString());
        var second = client.sendAsync(post("C1", "Lin"), HttpResponse.BodyHandlers.ofString());

        var firstResponse = first.get(10, java.util.concurrent.TimeUnit.SECONDS);
        var secondResponse = second.get(10, java.util.concurrent.TimeUnit.SECONDS);
        assertThat(new int[] {firstResponse.statusCode(), secondResponse.statusCode()})
                .containsExactlyInAnyOrder(201, 409);

        var conflict = firstResponse.statusCode() == 409 ? firstResponse : secondResponse;
        assertThat(conflict.headers().firstValue("content-type").orElse(""))
                .startsWith("application/problem+json");
        var winner = firstResponse.statusCode() == 201 ? "Ada" : "Lin";
        assertThat(get("C1").body()).contains(winner);
    }

    private HttpResponse<String> get(String seat) throws Exception {
        var request = HttpRequest.newBuilder(uri("/" + seat)).timeout(Duration.ofSeconds(5)).build();
        return client.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private HttpRequest post(String seat, String customer) {
        var json = """
                {"seat":"%s","customer":"%s"}
                """.formatted(seat, customer);
        return HttpRequest.newBuilder(uri(""))
                .timeout(Duration.ofSeconds(5))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();
    }

    private URI uri(String path) {
        return URI.create("http://127.0.0.1:" + port + "/reservations" + path);
    }
}
