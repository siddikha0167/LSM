package com.example.Task5.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.Task5.Model.Book;
import java.util.List;


public interface BookRepository extends JpaRepository<Book,Integer> {
    public List<Book> findByAuthorName(String authorName);
    public List<Book> findByCategory(String category);
    public List<Book> findByAvailableCopies(int availableCopies);
    public List<Book> findByAvailableCopiesGreaterThan(int availableCopies);
}
