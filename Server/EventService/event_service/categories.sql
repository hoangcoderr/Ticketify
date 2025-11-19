create table event_service.categories
(
    id         varchar(255) not null
        primary key,
    created_at datetime(6)  not null,
    is_active  bit          null,
    name       varchar(255) not null,
    updated_at datetime(6)  null
)
    row_format = DYNAMIC;

