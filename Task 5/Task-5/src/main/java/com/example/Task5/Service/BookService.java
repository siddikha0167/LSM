package com.example.Task5.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.Task5.DAO.BookDAO;
import com.example.Task5.Model.Book;

@Service 
public class BookService {
    public final BookDAO dao;
    public BookService(BookDAO dao){
        this.dao=dao;
    }

    public Book saveBook(Book book){
        return dao.saveBook(book);
    }

    public List<Book> getBook(){
        return dao.getBook();
    }

    public Book getBookById(int id){
        return dao.getBookById(id);
    }

    public List<Book> getBookByAuthor(String author){
        return dao.getBookByAothor(author);
    }

    public List<Book> getBookByCat(String category){
        return dao.getBookByCat(category);
    }

    public List<Book> getBookByAvailable(){
        return dao.getBookByAvailable();
    }

    public List<Book> getBookByUnavailable(){
        return dao.getBookByUnA();
    }

    public void deleteById(int id){
        dao.deleteById(id);
    }

    public Book updateBook(int id,Book book){
        return dao.updateBook(id, book);
    }
}
