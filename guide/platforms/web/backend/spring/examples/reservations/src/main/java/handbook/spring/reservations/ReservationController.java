package handbook.spring.reservations;

import java.net.URI;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/reservations")
class ReservationController {
    private final ReservationService service;

    ReservationController(ReservationService service) {
        this.service = service;
    }

    @PostMapping
    ResponseEntity<Reservation> create(@Valid @RequestBody CreateReservation request) {
        Reservation reservation = service.reserve(request.seat(), request.customer());
        URI location = URI.create("/reservations/" + reservation.seat());
        return ResponseEntity.created(location).body(reservation);
    }

    @GetMapping("/{seat}")
    ResponseEntity<Reservation> find(@PathVariable String seat) {
        return ResponseEntity.of(service.find(seat));
    }

    @ExceptionHandler(DuplicateKeyException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    ProblemDetail alreadyReserved() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "Seat is already reserved");
    }

    record CreateReservation(
            @NotBlank @Pattern(regexp = "[A-Z][0-9]{1,3}") String seat,
            @NotBlank @Size(max = 80) String customer) {
    }
}
