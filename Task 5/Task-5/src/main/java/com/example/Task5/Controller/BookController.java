package com.example.Task5.Controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.Task5.Model.Book;
import com.example.Task5.Service.BookService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;

@CrossOrigin (origins = "*")
@RestController 
@RequestMapping("/api/books")
public class BookController {
    public final BookService service;
    public BookController(BookService service){
        this.service=service;
    }

    @PostMapping
    public Book saveBook(@RequestBody Book book){
        return service.saveBook(book);
    }
    
    @GetMapping
    public List<Book> getBook(){
        return service.getBook();
    }
    
    @GetMapping ("/{id}")
    public Book getBookById(@PathVariable int id){
        return service.getBookById(id);
    }

    @GetMapping ("/author/{authorName}")
    public List<Book> getBookByAuthor(@PathVariable String authorName){
        return service.getBookByAuthor(authorName);
    }

    @GetMapping ("/category/{category}")
    public List<Book> getBookByCat(@PathVariable String category){
        return service.getBookByCat(category);
    }

    @GetMapping ("/available")
    public List<Book> getBookByAvailable(){
        return service.getBookByAvailable();
    }

    @GetMapping ("/unavailable")
    public List<Book> getBookByUnA(){
        return service.getBookByUnavailable();
    }

    @DeleteMapping ("/{id}")
    public void deleteById(@PathVariable int id){
        service.deleteById(id);
    }

    @PutMapping("/{id}")
    public Book updateBook(@PathVariable int id,@RequestBody Book book){
        return service.updateBook(id, book);
    }
}
