package handbook.spring.reservations;

import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class ReservationService {
    private final JdbcClient jdbc;

    ReservationService(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public Reservation reserve(String seat, String customer) {
        jdbc.sql("insert into reservations (seat, customer) values (:seat, :customer)")
                .param("seat", seat)
                .param("customer", customer)
                .update();
        return new Reservation(seat, customer);
    }

    Optional<Reservation> find(String seat) {
        return jdbc.sql("select seat, customer from reservations where seat = :seat")
                .param("seat", seat)
                .query((row, rowNumber) ->
                        new Reservation(row.getString("seat"), row.getString("customer")))
                .optional();
    }
}
