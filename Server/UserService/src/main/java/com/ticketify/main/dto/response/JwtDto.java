package com.ticketify.main.dto.response;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
@Builder
public class JwtDto {
    private String token;
    private Date expiredIn;
}
    