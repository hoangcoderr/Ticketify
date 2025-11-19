create table event_service.event_images
(
    id          varchar(255) not null
        primary key,
    event_id    varchar(255) not null,
    image_url   varchar(255) not null,
    uploaded_at datetime(6)  not null
)
    row_format = DYNAMIC;

create index idx_event_id
    on event_service.event_images (event_id);

