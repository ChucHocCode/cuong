package com.parking.repository;

import com.parking.entity.Card;
import com.parking.enums.CardStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CardRepository extends JpaRepository<Card, Long> {
    Optional<Card> findByCardCode(String cardCode);
    Optional<Card> findByCardCodeAndStatus(String cardCode, CardStatus status);
    List<Card> findByStatus(CardStatus status);
    boolean existsByCardCode(String cardCode);
}
