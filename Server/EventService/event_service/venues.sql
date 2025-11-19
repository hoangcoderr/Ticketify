create table event_service.venues
(
    id             varchar(255)   not null
        primary key,
    created_at     datetime(6)    not null,
    description    text           null,
    district       varchar(100)   not null,
    full_address   text           null,
    is_active      bit            null,
    latitude       decimal(10, 8) null,
    longitude      decimal(11, 8) null,
    name           varchar(255)   not null,
    province       varchar(100)   not null,
    street_address varchar(255)   not null,
    updated_at     datetime(6)    null,
    venue_name     varchar(255)   not null,
    ward           varchar(100)   not null
)
    row_format = DYNAMIC;

