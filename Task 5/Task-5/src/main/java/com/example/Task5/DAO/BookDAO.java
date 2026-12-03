package com.example.Task5.DAO;

import java.util.List;

import org.springframework.stereotype.Component;

import com.example.Task5.Model.Book;
import com.example.Task5.Repository.BookRepository;

@Component 
public class BookDAO {
    public final BookRepository repository;
    public BookDAO(BookRepository repository){
        this.repository=repository;
    }
    //inserting books 
    public Book saveBook(Book book){
        return repository.save(book);
    }
    //retrive all books 
    public List<Book> getBook(){
        return repository.findAll();
    }
    //retrive book by id
    public Book getBookById(int id){
        return repository.findById(id).get();
    }
    //retrive book by author name
    public List<Book> getBookByAothor(String authorName){
        return repository.findByAuthorName(authorName);
    }
    //retrive book by category
    public List<Book> getBookByCat(String category){
        return repository.findByCategory(category);
    }
    //retrive book by available
    public List<Book> getBookByAvailable(){
        return repository.findByAvailableCopiesGreaterThan(0);
    }
    //retrive by unavailable
    public List<Book> getBookByUnA(){
        return repository.findByAvailableCopies(0);
    }
    //delete by id
    public void deleteById(int id){
        repository.deleteById(id);
    }
    //update by id
    public Book updateBook(int id,Book book){
        Book oldData=repository.findById(id).orElseThrow();

        oldData.setBook_title(book.getBook_title());
        oldData.setAuthorName(book.getAuthorName());
        oldData.setCategory(book.getCategory());
        oldData.setPublisher(book.getPublisher());
        oldData.setPrice(book.getPrice());
        oldData.setTotal_copies(book.getTotal_copies());
        oldData.setAvailableCopies(book.getAvailableCopies());

        return repository.save(oldData);
    }
}
