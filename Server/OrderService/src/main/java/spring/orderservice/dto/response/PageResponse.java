package spring.orderservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Setter@Getter@AllArgsConstructor@NoArgsConstructor
public class PageResponse<T> {

    private List<T> data;
    private int page;
    private int limit;
    private long totalItems;
    private int totalPages;


    public PageResponse(List<T> data, int page, int limit, long totalItems) {
        this.data = data;
        this.page = page;
        this.limit = limit;
        this.totalItems = totalItems;
        this.totalPages = (int) Math.ceil((double) totalItems / limit);
    }
}
