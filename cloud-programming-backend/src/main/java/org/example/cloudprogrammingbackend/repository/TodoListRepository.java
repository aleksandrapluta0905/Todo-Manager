package org.example.cloudprogrammingbackend.repository;

import org.example.cloudprogrammingbackend.model.TodoList;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TodoListRepository extends JpaRepository<TodoList, Long> {

    List<TodoList> findByUsername(String user);
}
