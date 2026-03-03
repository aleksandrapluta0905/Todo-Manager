package org.example.cloudprogrammingbackend.service;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.example.cloudprogrammingbackend.exception.ApplicationException;
import org.example.cloudprogrammingbackend.model.TodoItem;
import org.example.cloudprogrammingbackend.repository.TodoItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.auth.credentials.DefaultCredentialsProvider;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

import java.io.IOException;
import java.io.InputStream;
import java.util.Objects;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ImageService {

    private S3Client s3Client;

    @Value("${aws.s3.bucketName}")
    private String bucketName;

    @Value("${aws.s3.region}")
    private String regionName;

    @Autowired
    private final TodoItemRepository todoItemRepository;

    @PostConstruct
    public void setupAWSClient() {
        s3Client = S3Client.builder()
                .region(Region.of(regionName))
                .credentialsProvider(DefaultCredentialsProvider.create())
                .build();
    }

    public String addImage(MultipartFile multipartFile, Long todoItemId) throws Exception {
        Optional<TodoItem> optionalTodoItem = Optional.ofNullable(todoItemRepository
                .findById(todoItemId)
                .orElseThrow(() -> new ApplicationException("todoitem/01", "TodoItem not found with id: " + todoItemId, 404)));
        String originalFilename = Objects.requireNonNull(multipartFile.getOriginalFilename());
        int lastDotIndex = originalFilename.lastIndexOf(".");

        if (lastDotIndex == -1 || lastDotIndex == originalFilename.length() - 1) {
            throw new ApplicationException("file/01", "File has no extension.", 400);
        }

        String extension = originalFilename.substring(lastDotIndex).toLowerCase();

        if (!extension.equals(".png") &&
                !extension.equals(".jpg") &&
                !extension.equals(".jpeg")) {
            throw new ApplicationException("file/02",
                    "Unsupported file format. Only PNG, JPG, and JPEG are allowed.", 400);
        }

        String filePath = "todoitem-" + todoItemId + extension;

        try (InputStream inputStream = multipartFile.getInputStream()) {
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(filePath)
                    .build();

            s3Client.putObject(putObjectRequest,
                    RequestBody.fromInputStream(inputStream, multipartFile.getSize()));

            TodoItem todoItem = optionalTodoItem.get();
            todoItem.setFileName(filePath);
            todoItemRepository.save(todoItem);

            return filePath;
        } catch (IOException e) {
            throw new ApplicationException("file/03", "Error while reading or uploading file: " + e.getMessage(), 500);
        }
    }

    public byte[] getFile(String key) {
        try {
            GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .build();

            ResponseInputStream<GetObjectResponse> s3Object = s3Client.getObject(getObjectRequest);
            return s3Object.readAllBytes();
        } catch (S3Exception | IOException e) {
            throw new RuntimeException("Error fetching file from S3: " + e.getMessage(), e);
        }
    }
}