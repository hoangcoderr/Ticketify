create table event_service.event_view_logs
(
    id        bigint auto_increment
        primary key,
    event_id  varchar(255) not null,
    viewed_at datetime(6)  not null
)
    row_format = DYNAMIC;

create index idx_event_id
    on event_service.event_view_logs (event_id);

create index idx_viewed_at
    on event_service.event_view_logs (viewed_at);

