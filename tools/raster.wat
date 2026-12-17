(module $raster.wasm
  (type (;0;) (func (param i32 i32 i32 i32 i32)))
  (type (;1;) (func (param i32 i32 f32 i32 i32 f32 f32 f32) (result i32)))
  (type (;2;) (func (param i32 i32 i32 i32 i32 i32 i32 i32 i32 i32 i32 f32 f32 f32)))
  (type (;3;) (func (param i32 i32 i32)))
  (type (;4;) (func (param i32 i32)))
  (func $texture (type 0) (param i32 i32 i32 i32 i32)
    local.get 0
    i32.const 144
    i32.mul
    local.get 1
    i32.const 12
    i32.mul
    i32.add
    local.tee 1
    i32.const 1048584
    i32.add
    local.get 4
    i32.store
    local.get 1
    i32.const 1048580
    i32.add
    local.get 3
    i32.store
    local.get 1
    i32.const 1048576
    i32.add
    local.get 2
    i32.store)
  (func $begin (type 1) (param i32 i32 f32 i32 i32 f32 f32 f32) (result i32)
    (local f32 f32 f32 i32 i32 i32 i32 i32 i32 f32 f32 f32 f32 f32 f32 f32 f32 f32 i32 i32 i32 f32 f32 f32 f32 i32 f32 f32 f32 f32 f32 f32 f32)
    i32.const 0
    local.get 1
    i32.store offset=1069316
    i32.const 0
    local.get 0
    i32.store offset=1069312
    i32.const 0
    local.get 2
    f32.store offset=1069320
    i32.const 0
    local.get 5
    f32.store offset=1069324
    i32.const 0
    local.get 6
    f32.store offset=1069328
    i32.const 0
    local.get 7
    f32.store offset=1069332
    i32.const 0
    local.get 6
    f32.const 0x1.d8p+5 (;=59;)
    f32.mul
    f32.const 0x1.7p+7 (;=184;)
    f32.add
    local.get 7
    f32.const 0x1.4p+4 (;=20;)
    f32.mul
    f32.add
    local.tee 8
    f32.store offset=1069336
    i32.const 0
    local.get 6
    f32.const -0x1.ap+5 (;=-52;)
    f32.mul
    f32.const 0x1.bep+7 (;=223;)
    f32.add
    local.get 7
    f32.const 0x1.ep+3 (;=15;)
    f32.mul
    f32.add
    local.tee 9
    f32.store offset=1069340
    i32.const 0
    local.get 6
    f32.const -0x1.5p+6 (;=-84;)
    f32.mul
    f32.const 0x1.ecp+7 (;=246;)
    f32.add
    local.get 7
    f32.const 0x1.cp+2 (;=7;)
    f32.mul
    f32.add
    local.tee 10
    f32.store offset=1069344
    block  ;; label = @1
      local.get 1
      i32.const 1
      i32.lt_s
      br_if 0 (;@1;)
      local.get 4
      i32.const 144
      i32.mul
      local.tee 4
      i32.const 1048580
      i32.add
      i32.load
      local.set 11
      local.get 4
      i32.const 1048576
      i32.add
      local.tee 4
      i32.load
      local.set 12
      block  ;; label = @2
        block  ;; label = @3
          local.get 9
          f32.const 0x1.fep+7 (;=255;)
          local.get 9
          f32.const 0x1.fep+7 (;=255;)
          f32.lt
          select
          f32.const 0x0p+0 (;=0;)
          f32.max
          local.tee 9
          f32.abs
          f32.const 0x1p+31 (;=2.14748e+09;)
          f32.lt
          i32.eqz
          br_if 0 (;@3;)
          local.get 9
          i32.trunc_f32_s
          local.set 13
          br 1 (;@2;)
        end
        i32.const -2147483648
        local.set 13
      end
      local.get 13
      i32.const 8
      i32.shl
      local.set 13
      block  ;; label = @2
        block  ;; label = @3
          local.get 8
          f32.const 0x1.fep+7 (;=255;)
          local.get 8
          f32.const 0x1.fep+7 (;=255;)
          f32.lt
          select
          f32.const 0x0p+0 (;=0;)
          f32.max
          local.tee 8
          f32.abs
          f32.const 0x1p+31 (;=2.14748e+09;)
          f32.lt
          i32.eqz
          br_if 0 (;@3;)
          local.get 8
          i32.trunc_f32_s
          local.set 14
          br 1 (;@2;)
        end
        i32.const -2147483648
        local.set 14
      end
      local.get 13
      local.get 14
      i32.or
      local.set 13
      block  ;; label = @2
        block  ;; label = @3
          local.get 10
          f32.const 0x1.fep+7 (;=255;)
          local.get 10
          f32.const 0x1.fep+7 (;=255;)
          f32.lt
          select
          f32.const 0x0p+0 (;=0;)
          f32.max
          local.tee 8
          f32.abs
          f32.const 0x1p+31 (;=2.14748e+09;)
          f32.lt
          i32.eqz
          br_if 0 (;@3;)
          local.get 8
          i32.trunc_f32_s
          local.set 14
          br 1 (;@2;)
        end
        i32.const -2147483648
        local.set 14
      end
      local.get 13
      local.get 14
      i32.const 16
      i32.shl
      i32.or
      local.set 15
      local.get 0
      i32.const 2
      i32.shl
      local.set 16
      f32.const 0x1p+0 (;=1;)
      local.get 2
      f32.div
      local.set 17
      local.get 6
      f32.const 0x1.89374cp-6 (;=0.024;)
      f32.mul
      f32.const 0x1.a9fbe8p-7 (;=0.013;)
      f32.add
      local.set 18
      local.get 5
      f32.const 0x1.b866e4p-12 (;=0.00042;)
      f32.mul
      f32.const 0x1.d1eb86p-2 (;=0.455;)
      f32.add
      local.set 19
      local.get 6
      f32.const 0x1.989374p-2 (;=0.399;)
      f32.mul
      f32.const -0x1.19999ap-1 (;=-0.55;)
      f32.add
      local.set 20
      local.get 6
      f32.const -0x1.d70a3ep-3 (;=-0.23;)
      f32.mul
      f32.const 0x1.f5c29p-2 (;=0.49;)
      f32.add
      local.set 21
      local.get 6
      f32.const -0x1.333334p-3 (;=-0.15;)
      f32.mul
      f32.const 0x1.7ae148p-2 (;=0.37;)
      f32.add
      local.get 7
      f32.mul
      local.set 10
      local.get 0
      f32.convert_i32_s
      f32.const -0x1p-1 (;=-0.5;)
      f32.mul
      f32.const 0x1p-1 (;=0.5;)
      f32.add
      local.set 22
      local.get 1
      f32.convert_i32_s
      f32.const 0x1p-1 (;=0.5;)
      f32.mul
      f32.const -0x1p-1 (;=-0.5;)
      f32.add
      local.set 23
      local.get 11
      i32.const -1
      i32.add
      f32.convert_i32_s
      local.set 24
      local.get 4
      i32.load offset=8
      i32.const -1
      i32.add
      f32.convert_i32_s
      local.set 25
      local.get 0
      i32.const 1
      i32.lt_s
      local.set 26
      i32.const 0
      local.set 27
      i32.const 0
      local.set 28
      loop  ;; label = @2
        block  ;; label = @3
          local.get 26
          br_if 0 (;@3;)
          local.get 3
          f32.load offset=20
          local.get 23
          local.get 28
          f32.convert_i32_s
          f32.sub
          local.get 17
          f32.mul
          local.tee 29
          f32.mul
          local.set 30
          local.get 3
          f32.load offset=36
          local.set 31
          local.get 3
          f32.load offset=4
          local.set 32
          i32.const 0
          local.set 13
          local.get 27
          local.set 4
          loop  ;; label = @4
            local.get 4
            i32.const 1069360
            i32.add
            i32.const 0
            i32.store
            local.get 15
            local.set 14
            block  ;; label = @5
              local.get 30
              local.get 32
              local.get 22
              local.get 13
              f32.convert_i32_s
              f32.add
              local.get 17
              f32.mul
              local.tee 7
              f32.mul
              f32.add
              local.get 31
              f32.sub
              local.tee 2
              f32.const -0x1.0624dep-9 (;=-0.002;)
              f32.lt
              br_if 0 (;@5;)
              block  ;; label = @6
                block  ;; label = @7
                  local.get 3
                  f32.load offset=24
                  local.get 29
                  f32.mul
                  local.get 3
                  f32.load offset=8
                  local.get 7
                  f32.mul
                  f32.add
                  local.get 3
                  f32.load offset=40
                  f32.sub
                  local.tee 5
                  f32.abs
                  local.tee 8
                  local.get 3
                  f32.load offset=16
                  local.get 29
                  f32.mul
                  local.get 3
                  f32.load
                  local.get 7
                  f32.mul
                  f32.add
                  local.get 3
                  f32.load offset=32
                  f32.sub
                  local.tee 7
                  f32.abs
                  local.tee 9
                  f32.le
                  br_if 0 (;@7;)
                  local.get 9
                  local.get 8
                  f32.const 0x1.ad7f2ap-24 (;=1e-07;)
                  f32.add
                  f32.div
                  local.tee 8
                  f32.const 0x1.0f9096p-4 (;=0.0663;)
                  f32.mul
                  f32.const 0x1.f52546p-3 (;=0.2447;)
                  f32.add
                  f32.const 0x1p+0 (;=1;)
                  local.get 8
                  f32.sub
                  f32.mul
                  f32.const 0x1.921fb6p-1 (;=0.785398;)
                  f32.add
                  local.get 8
                  f32.mul
                  local.set 8
                  br 1 (;@6;)
                end
                local.get 8
                local.get 9
                f32.const 0x1.ad7f2ap-24 (;=1e-07;)
                f32.add
                f32.div
                local.tee 8
                f32.const -0x1.0f9096p-4 (;=-0.0663;)
                f32.mul
                f32.const -0x1.f52546p-3 (;=-0.2447;)
                f32.add
                f32.const 0x1p+0 (;=1;)
                local.get 8
                f32.sub
                f32.mul
                f32.const -0x1.921fb6p-1 (;=-0.785398;)
                f32.add
                local.get 8
                f32.mul
                f32.const 0x1.921fb6p+0 (;=1.5708;)
                f32.add
                local.set 8
              end
              f32.const 0x1.921fb6p+1 (;=3.14159;)
              local.get 8
              f32.sub
              local.get 8
              local.get 5
              f32.const 0x0p+0 (;=0;)
              f32.gt
              select
              local.tee 8
              f32.neg
              local.get 8
              local.get 7
              f32.const 0x0p+0 (;=0;)
              f32.lt
              select
              local.set 9
              block  ;; label = @6
                block  ;; label = @7
                  local.get 5
                  local.get 5
                  f32.mul
                  local.get 7
                  local.get 7
                  f32.mul
                  f32.add
                  f32.sqrt
                  local.tee 7
                  local.get 2
                  f32.abs
                  local.tee 5
                  f32.le
                  br_if 0 (;@7;)
                  local.get 5
                  local.get 7
                  f32.const 0x1.ad7f2ap-24 (;=1e-07;)
                  f32.add
                  f32.div
                  local.tee 7
                  f32.const 0x1.0f9096p-4 (;=0.0663;)
                  f32.mul
                  f32.const 0x1.f52546p-3 (;=0.2447;)
                  f32.add
                  f32.const 0x1p+0 (;=1;)
                  local.get 7
                  f32.sub
                  f32.mul
                  f32.const 0x1.921fb6p-1 (;=0.785398;)
                  f32.add
                  local.get 7
                  f32.mul
                  local.set 7
                  br 1 (;@6;)
                end
                local.get 7
                local.get 5
                f32.const 0x1.ad7f2ap-24 (;=1e-07;)
                f32.add
                f32.div
                local.tee 7
                f32.const -0x1.0f9096p-4 (;=-0.0663;)
                f32.mul
                f32.const -0x1.f52546p-3 (;=-0.2447;)
                f32.add
                f32.const 0x1p+0 (;=1;)
                local.get 7
                f32.sub
                f32.mul
                f32.const -0x1.921fb6p-1 (;=-0.785398;)
                f32.add
                local.get 7
                f32.mul
                f32.const 0x1.921fb6p+0 (;=1.5708;)
                f32.add
                local.set 7
              end
              block  ;; label = @6
                block  ;; label = @7
                  local.get 19
                  local.get 9
                  f32.const 0x1.45f306p-3 (;=0.159155;)
                  f32.mul
                  f32.add
                  local.tee 5
                  local.get 5
                  f32.floor
                  f32.sub
                  local.get 24
                  f32.mul
                  local.tee 5
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 5
                  i32.trunc_f32_s
                  local.set 14
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 14
              end
              local.get 14
              i32.const 2
              i32.shl
              local.set 14
              block  ;; label = @6
                block  ;; label = @7
                  f32.const 0x1p+0 (;=1;)
                  local.get 7
                  f32.neg
                  local.get 7
                  local.get 2
                  f32.const 0x0p+0 (;=0;)
                  f32.lt
                  select
                  local.tee 2
                  f32.const -0x1.45f30ep-1 (;=-0.63662;)
                  f32.mul
                  f32.const 0x1p+0 (;=1;)
                  f32.add
                  local.tee 7
                  local.get 7
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.get 25
                  f32.mul
                  local.tee 7
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 7
                  i32.trunc_f32_s
                  local.set 33
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 33
              end
              block  ;; label = @6
                block  ;; label = @7
                  f32.const 0x1p+0 (;=1;)
                  local.get 2
                  f32.const 0x1.cp+3 (;=14;)
                  f32.mul
                  f32.const 0x1.1p+2 (;=4.25;)
                  f32.add
                  local.get 2
                  f32.mul
                  f32.const 0x1p+0 (;=1;)
                  f32.add
                  f32.div
                  local.tee 7
                  f32.const 0x1.84p+6 (;=97;)
                  f32.mul
                  local.tee 8
                  f32.const 0x1.16p+7 (;=139;)
                  f32.add
                  f32.const 0x1.6p+5 (;=44;)
                  local.get 8
                  f32.const 0x1p+0 (;=1;)
                  local.get 2
                  f32.const 0x1.99999ap+1 (;=3.2;)
                  f32.mul
                  local.tee 5
                  local.get 5
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 5
                  local.get 5
                  f32.mul
                  f32.const 0x1.8p+1 (;=3;)
                  local.get 5
                  local.get 5
                  f32.add
                  f32.sub
                  f32.mul
                  local.tee 5
                  f32.const 0x1.9p+5 (;=50;)
                  f32.mul
                  local.tee 34
                  f32.add
                  f32.sub
                  local.get 34
                  f32.const -0x1.06p+7 (;=-131;)
                  f32.add
                  f32.const 0x1p+0 (;=1;)
                  local.get 2
                  f32.const 0x1.a147aep+0 (;=1.63;)
                  f32.mul
                  f32.const -0x1.d35a86p-4 (;=-0.1141;)
                  f32.add
                  local.tee 8
                  local.get 8
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 8
                  local.get 8
                  f32.mul
                  f32.const 0x1.8p+1 (;=3;)
                  local.get 8
                  local.get 8
                  f32.add
                  f32.sub
                  f32.mul
                  local.tee 8
                  f32.mul
                  f32.add
                  local.get 6
                  f32.mul
                  f32.add
                  local.tee 35
                  local.get 12
                  local.get 11
                  local.get 33
                  i32.mul
                  i32.const 2
                  i32.shl
                  i32.add
                  local.get 14
                  i32.add
                  i32.load
                  local.tee 14
                  i32.const 16
                  i32.shr_u
                  i32.const 255
                  i32.and
                  f32.convert_i32_u
                  f32.const 0x1.041894p-3 (;=0.127;)
                  f32.mul
                  local.tee 34
                  f32.add
                  local.get 7
                  f32.const 0x1.fp+6 (;=124;)
                  f32.mul
                  local.tee 36
                  f32.const 0x1.ap+6 (;=104;)
                  f32.add
                  f32.const 0x1.48p+6 (;=82;)
                  local.get 36
                  local.get 5
                  f32.const 0x1.5p+6 (;=84;)
                  f32.mul
                  local.tee 37
                  f32.add
                  f32.sub
                  local.get 37
                  f32.const -0x1.28p+7 (;=-148;)
                  f32.add
                  local.get 8
                  f32.mul
                  f32.add
                  local.get 6
                  f32.mul
                  f32.add
                  local.get 35
                  f32.sub
                  f32.const 0x1.ae147ap-1 (;=0.84;)
                  f32.mul
                  f32.add
                  local.tee 37
                  f32.const 0x1p+0 (;=1;)
                  f32.const 0x1p+0 (;=1;)
                  local.get 20
                  local.get 2
                  f32.add
                  local.tee 35
                  local.get 35
                  f32.mul
                  local.get 21
                  local.get 9
                  f32.add
                  local.tee 9
                  local.get 9
                  f32.mul
                  f32.add
                  local.tee 35
                  f32.sub
                  local.tee 9
                  local.get 9
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.get 18
                  f32.mul
                  local.get 35
                  f32.const 0x1.d9999ap+1 (;=3.7;)
                  f32.mul
                  f32.const 0x1.78d4fep-5 (;=0.046;)
                  f32.add
                  f32.div
                  local.tee 36
                  f32.const 0x1.8ap+7 (;=197;)
                  f32.mul
                  f32.add
                  f32.const 0x1p+0 (;=1;)
                  local.get 14
                  i32.const 255
                  i32.and
                  f32.convert_i32_u
                  local.get 14
                  i32.const 8
                  i32.shr_u
                  i32.const 255
                  i32.and
                  f32.convert_i32_u
                  local.tee 38
                  f32.const 0x1.fffffap-1 (;=1;)
                  f32.mul
                  f32.const 0x1.47ae14p-7 (;=0.01;)
                  f32.add
                  f32.div
                  local.tee 9
                  local.get 9
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 9
                  f32.const 0x1.84p+6 (;=97;)
                  f32.mul
                  f32.const 0x1.acp+6 (;=107;)
                  f32.add
                  local.get 9
                  f32.const 0x1.bp+5 (;=54;)
                  f32.mul
                  f32.const 0x1.acp+7 (;=214;)
                  f32.add
                  local.tee 39
                  f32.sub
                  local.get 6
                  f32.mul
                  local.get 39
                  f32.add
                  local.get 37
                  f32.sub
                  f32.const 0x1p+0 (;=1;)
                  local.get 2
                  f32.const 0x1.4p+3 (;=10;)
                  f32.mul
                  f32.const -0x1.eb852p-4 (;=-0.12;)
                  f32.add
                  local.tee 2
                  local.get 2
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 2
                  local.get 2
                  f32.mul
                  local.get 38
                  f32.const 0x1.0100fep-8 (;=0.00392157;)
                  f32.mul
                  f32.mul
                  f32.const 0x1.8p+1 (;=3;)
                  local.get 2
                  local.get 2
                  f32.add
                  f32.sub
                  f32.mul
                  local.tee 37
                  f32.mul
                  f32.add
                  local.tee 38
                  f32.const 0x1p+0 (;=1;)
                  local.get 35
                  f32.const 0x1.518p+11 (;=2700;)
                  f32.mul
                  f32.const -0x1.eac082p+0 (;=-1.917;)
                  f32.add
                  local.tee 2
                  local.get 2
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 2
                  local.get 2
                  f32.mul
                  local.get 2
                  local.get 2
                  f32.add
                  f32.const 0x1.8p+1 (;=3;)
                  f32.sub
                  f32.mul
                  f32.const 0x1p+0 (;=1;)
                  f32.add
                  local.tee 35
                  f32.const 0x1.78p+7 (;=188;)
                  f32.mul
                  local.tee 39
                  f32.add
                  local.get 7
                  f32.const 0x1.3p+5 (;=38;)
                  f32.mul
                  f32.const 0x1.9ap+7 (;=205;)
                  f32.add
                  local.get 38
                  f32.sub
                  local.get 10
                  f32.mul
                  f32.add
                  local.tee 2
                  f32.const 0x1.fep+7 (;=255;)
                  local.get 2
                  f32.const 0x1.fep+7 (;=255;)
                  f32.lt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 2
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 2
                  i32.trunc_f32_s
                  local.set 14
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 14
              end
              local.get 14
              i32.const 8
              i32.shl
              local.set 14
              block  ;; label = @6
                block  ;; label = @7
                  local.get 7
                  f32.const 0x1.56p+7 (;=171;)
                  f32.mul
                  local.tee 2
                  f32.const 0x1.dp+4 (;=29;)
                  f32.add
                  f32.const 0x1.c4p+7 (;=226;)
                  local.get 2
                  local.get 5
                  f32.const 0x1.7p+5 (;=46;)
                  f32.mul
                  local.tee 38
                  f32.add
                  f32.sub
                  local.get 38
                  f32.const -0x1.c4p+7 (;=-226;)
                  f32.add
                  local.get 8
                  f32.mul
                  f32.add
                  local.get 6
                  f32.mul
                  f32.add
                  local.tee 38
                  local.get 34
                  f32.add
                  local.get 2
                  f32.const 0x1.ep+3 (;=15;)
                  f32.add
                  f32.const 0x1.ep+7 (;=240;)
                  local.get 2
                  local.get 5
                  f32.const 0x1.0cp+6 (;=67;)
                  f32.mul
                  local.tee 40
                  f32.add
                  f32.sub
                  local.get 40
                  f32.const -0x1.b2p+7 (;=-217;)
                  f32.add
                  local.get 8
                  f32.mul
                  f32.add
                  local.get 6
                  f32.mul
                  f32.add
                  local.get 38
                  f32.sub
                  f32.const 0x1.b851ecp-1 (;=0.86;)
                  f32.mul
                  f32.add
                  local.tee 2
                  local.get 36
                  f32.const 0x1.fep+7 (;=255;)
                  f32.mul
                  f32.add
                  local.get 9
                  f32.const 0x1.5ep+7 (;=175;)
                  f32.mul
                  f32.const 0x1.0ep+7 (;=135;)
                  f32.add
                  local.get 9
                  f32.const 0x1.64p+6 (;=89;)
                  f32.mul
                  f32.const 0x1.66p+7 (;=179;)
                  f32.add
                  local.tee 38
                  f32.sub
                  local.get 6
                  f32.mul
                  local.get 38
                  f32.add
                  local.get 2
                  f32.sub
                  local.get 37
                  f32.mul
                  f32.add
                  local.tee 2
                  local.get 39
                  f32.add
                  local.get 7
                  f32.const 0x1.ap+5 (;=52;)
                  f32.mul
                  f32.const 0x1.6cp+7 (;=182;)
                  f32.add
                  local.get 2
                  f32.sub
                  local.get 10
                  f32.mul
                  f32.add
                  local.tee 2
                  f32.const 0x1.fep+7 (;=255;)
                  local.get 2
                  f32.const 0x1.fep+7 (;=255;)
                  f32.lt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 2
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 2
                  i32.trunc_f32_s
                  local.set 33
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 33
              end
              local.get 14
              local.get 33
              i32.or
              local.set 14
              block  ;; label = @6
                block  ;; label = @7
                  f32.const -0x1.ccp+6 (;=-115;)
                  local.get 7
                  f32.const 0x1.2p+3 (;=9;)
                  f32.mul
                  local.tee 2
                  f32.sub
                  local.get 5
                  f32.const 0x1.78p+5 (;=47;)
                  f32.mul
                  local.tee 38
                  f32.add
                  f32.const 0x1.8p+2 (;=6;)
                  local.get 38
                  f32.sub
                  local.get 8
                  f32.mul
                  f32.add
                  local.get 6
                  f32.mul
                  local.get 2
                  f32.const 0x1.eap+7 (;=245;)
                  f32.add
                  f32.add
                  local.tee 2
                  local.get 34
                  f32.add
                  f32.const -0x1.64p+6 (;=-89;)
                  local.get 7
                  f32.const 0x1.2p+5 (;=36;)
                  f32.mul
                  local.tee 34
                  f32.sub
                  local.get 5
                  f32.const 0x1.d8p+5 (;=59;)
                  f32.mul
                  local.tee 5
                  f32.add
                  f32.const -0x1p+3 (;=-8;)
                  local.get 5
                  f32.sub
                  local.get 8
                  f32.mul
                  f32.add
                  local.get 6
                  f32.mul
                  local.get 34
                  f32.const 0x1.bp+7 (;=216;)
                  f32.add
                  f32.add
                  local.get 2
                  f32.sub
                  f32.const 0x1.7ae148p-1 (;=0.74;)
                  f32.mul
                  f32.add
                  local.tee 2
                  local.get 36
                  f32.const 0x1.9p+6 (;=100;)
                  f32.mul
                  f32.add
                  local.get 9
                  f32.const -0x1.cp+4 (;=-28;)
                  f32.mul
                  f32.const 0x1.48p+7 (;=164;)
                  f32.add
                  local.get 9
                  f32.const 0x1.8p+2 (;=6;)
                  f32.mul
                  f32.const 0x1.f4p+7 (;=250;)
                  f32.add
                  local.tee 5
                  f32.sub
                  local.get 6
                  f32.mul
                  local.get 5
                  f32.add
                  local.get 2
                  f32.sub
                  local.get 37
                  f32.mul
                  f32.add
                  local.tee 2
                  local.get 35
                  f32.const 0x1.12p+7 (;=137;)
                  f32.mul
                  f32.add
                  local.get 7
                  f32.const 0x1.4p+4 (;=20;)
                  f32.mul
                  f32.const 0x1.ccp+7 (;=230;)
                  f32.add
                  local.get 2
                  f32.sub
                  local.get 10
                  f32.mul
                  f32.add
                  local.tee 7
                  f32.const 0x1.fep+7 (;=255;)
                  local.get 7
                  f32.const 0x1.fep+7 (;=255;)
                  f32.lt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 7
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 7
                  i32.trunc_f32_s
                  local.set 33
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 33
              end
              local.get 14
              local.get 33
              i32.const 16
              i32.shl
              i32.or
              local.set 14
            end
            local.get 4
            i32.const 17846576
            i32.add
            local.get 14
            i32.const -16777216
            i32.or
            i32.store
            local.get 4
            i32.const 4
            i32.add
            local.set 4
            local.get 0
            local.get 13
            i32.const 1
            i32.add
            local.tee 13
            i32.ne
            br_if 0 (;@4;)
          end
        end
        local.get 27
        local.get 16
        i32.add
        local.set 27
        local.get 28
        i32.const 1
        i32.add
        local.tee 28
        local.get 1
        i32.ne
        br_if 0 (;@2;)
      end
    end
    i32.const 17846576)
  (func $draw (type 2) (param i32 i32 i32 i32 i32 i32 i32 i32 i32 i32 i32 f32 f32 f32)
    (local i32 f32 f32 f32 i32 i32 i32 i32 i32 i32 f32 i32 i32 i32 i32 i32 i32 i32 i32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32)
    global.get $__stack_pointer
    i32.const 576
    i32.sub
    local.tee 14
    global.set $__stack_pointer
    i32.const 0
    local.get 8
    i32.store offset=34623796
    i32.const 0
    local.get 10
    i32.store offset=34623792
    i32.const 0
    local.get 9
    i32.store offset=34623800
    block  ;; label = @1
      local.get 5
      i32.const 1
      i32.lt_s
      br_if 0 (;@1;)
      i32.const 0
      i32.load offset=1069316
      f32.convert_i32_s
      f32.const 0x1p-1 (;=0.5;)
      f32.mul
      i32.const 0
      f32.load offset=1069320
      local.tee 15
      f32.div
      local.set 16
      i32.const 0
      i32.load offset=1069312
      f32.convert_i32_s
      f32.const 0x1p-1 (;=0.5;)
      f32.mul
      local.get 15
      f32.div
      local.set 17
      local.get 1
      i32.const 0
      i32.ne
      local.get 9
      i32.const 4
      i32.and
      i32.eqz
      i32.and
      local.set 18
      local.get 14
      i32.const 448
      i32.add
      i32.const 64
      i32.add
      local.set 19
      local.get 14
      i32.const 448
      i32.add
      i32.const 32
      i32.add
      local.set 20
      local.get 14
      i32.const 288
      i32.add
      i32.const 96
      i32.add
      local.set 21
      local.get 14
      i32.const 288
      i32.add
      i32.const 64
      i32.add
      local.set 22
      local.get 14
      i32.const 288
      i32.add
      i32.const 32
      i32.add
      local.set 23
      i32.const 0
      f32.load offset=1069328
      local.set 24
      local.get 4
      local.set 25
      i32.const 0
      local.set 26
      loop  ;; label = @2
        local.get 4
        local.get 26
        i32.const 2
        i32.shl
        i32.add
        local.set 27
        i32.const 31
        local.set 28
        i32.const 0
        local.set 8
        local.get 25
        local.set 29
        local.get 26
        local.set 30
        i32.const 0
        local.set 31
        loop  ;; label = @3
          local.get 30
          local.set 9
          block  ;; label = @4
            local.get 4
            i32.eqz
            br_if 0 (;@4;)
            local.get 29
            i32.load
            local.set 9
          end
          local.get 0
          local.get 9
          i32.const 12
          i32.mul
          i32.add
          local.tee 32
          i32.const 8
          i32.add
          f32.load
          local.tee 33
          local.set 34
          local.get 32
          i32.const 4
          i32.add
          f32.load
          local.tee 35
          local.set 15
          local.get 32
          f32.load
          local.tee 36
          local.set 37
          block  ;; label = @4
            local.get 7
            i32.eqz
            br_if 0 (;@4;)
            local.get 7
            f32.load offset=24
            local.get 35
            f32.mul
            local.get 7
            f32.load offset=8
            local.get 36
            f32.mul
            f32.add
            local.get 7
            f32.load offset=40
            local.get 33
            f32.mul
            f32.add
            local.get 7
            f32.load offset=56
            f32.add
            local.set 34
            local.get 7
            f32.load offset=20
            local.get 35
            f32.mul
            local.get 7
            f32.load offset=4
            local.get 36
            f32.mul
            f32.add
            local.get 7
            f32.load offset=36
            local.get 33
            f32.mul
            f32.add
            local.get 7
            f32.load offset=52
            f32.add
            local.set 15
            local.get 7
            f32.load offset=16
            local.get 35
            f32.mul
            local.get 7
            f32.load
            local.get 36
            f32.mul
            f32.add
            local.get 7
            f32.load offset=32
            local.get 33
            f32.mul
            f32.add
            local.get 7
            f32.load offset=48
            f32.add
            local.set 37
          end
          block  ;; label = @4
            block  ;; label = @5
              local.get 10
              i32.eqz
              br_if 0 (;@5;)
              local.get 37
              local.get 15
              f32.const 0x1.99999ap-1 (;=0.8;)
              f32.mul
              f32.add
              local.tee 33
              local.get 33
              f32.add
              f32.const 0x1p+7 (;=128;)
              f32.add
              local.set 38
              local.get 34
              local.get 15
              f32.const -0x1.e24dd2p-2 (;=-0.471;)
              f32.mul
              f32.add
              local.tee 33
              local.get 33
              f32.add
              local.set 33
              i32.const 0
              local.set 28
              local.get 15
              local.set 39
              br 1 (;@4;)
            end
            local.get 6
            f32.load offset=16
            local.get 35
            f32.mul
            local.get 6
            f32.load
            local.get 36
            f32.mul
            f32.add
            local.get 6
            f32.load offset=32
            local.get 33
            f32.mul
            f32.add
            local.get 6
            f32.load offset=48
            f32.add
            local.tee 38
            local.get 17
            local.get 6
            f32.load offset=56
            local.get 6
            f32.load offset=24
            local.get 35
            f32.mul
            local.get 6
            f32.load offset=8
            local.get 36
            f32.mul
            f32.add
            local.get 6
            f32.load offset=40
            local.get 33
            f32.mul
            f32.add
            f32.add
            local.tee 40
            f32.neg
            local.tee 39
            f32.mul
            f32.gt
            i32.const 2
            i32.shl
            local.get 38
            local.get 17
            local.get 40
            f32.mul
            f32.lt
            i32.const 1
            i32.shl
            i32.or
            local.get 6
            f32.load offset=20
            local.get 35
            f32.mul
            local.get 6
            f32.load offset=4
            local.get 36
            f32.mul
            f32.add
            local.get 6
            f32.load offset=36
            local.get 33
            f32.mul
            f32.add
            local.get 6
            f32.load offset=52
            f32.add
            local.tee 33
            local.get 16
            local.get 40
            f32.mul
            f32.lt
            i32.const 3
            i32.shl
            i32.or
            local.get 33
            local.get 16
            local.get 39
            f32.mul
            f32.gt
            i32.const 4
            i32.shl
            i32.or
            local.get 40
            f32.const -0x1.5c28f6p-3 (;=-0.17;)
            f32.gt
            local.tee 32
            i32.or
            local.get 28
            i32.and
            local.set 28
            local.get 31
            local.get 32
            i32.add
            local.set 31
          end
          block  ;; label = @4
            block  ;; label = @5
              local.get 3
              br_if 0 (;@5;)
              f32.const 0x0p+0 (;=0;)
              local.set 35
              f32.const 0x0p+0 (;=0;)
              local.set 36
              br 1 (;@4;)
            end
            local.get 3
            local.get 9
            i32.const 3
            i32.shl
            i32.add
            local.tee 9
            f32.load
            local.set 35
            local.get 9
            i32.const 4
            i32.add
            f32.load
            local.set 36
          end
          local.get 14
          i32.const 448
          i32.add
          local.get 8
          i32.add
          local.tee 9
          local.get 38
          f32.store
          local.get 9
          i32.const 28
          i32.add
          local.get 34
          f32.store
          local.get 9
          i32.const 24
          i32.add
          local.get 15
          f32.store
          local.get 9
          i32.const 20
          i32.add
          local.get 37
          f32.store
          local.get 9
          i32.const 16
          i32.add
          local.get 36
          f32.store
          local.get 9
          i32.const 12
          i32.add
          local.get 35
          f32.store
          local.get 9
          i32.const 8
          i32.add
          local.get 39
          f32.store
          local.get 9
          i32.const 4
          i32.add
          local.get 33
          f32.store
          local.get 29
          i32.const 4
          i32.add
          local.set 29
          local.get 30
          i32.const 1
          i32.add
          local.set 30
          local.get 8
          i32.const 32
          i32.add
          local.tee 8
          i32.const 96
          i32.ne
          br_if 0 (;@3;)
        end
        block  ;; label = @3
          local.get 28
          br_if 0 (;@3;)
          block  ;; label = @4
            block  ;; label = @5
              local.get 10
              br_if 0 (;@5;)
              local.get 26
              local.set 9
              block  ;; label = @6
                local.get 4
                i32.eqz
                br_if 0 (;@6;)
                local.get 27
                i32.load
                local.set 9
              end
              local.get 9
              i32.const 3
              i32.mul
              local.set 9
              local.get 11
              local.set 15
              local.get 12
              local.set 33
              local.get 13
              local.set 35
              block  ;; label = @6
                local.get 2
                i32.eqz
                br_if 0 (;@6;)
                local.get 2
                local.get 9
                i32.const 2
                i32.shl
                i32.add
                local.tee 8
                f32.load
                local.get 11
                f32.mul
                local.set 15
                local.get 8
                i32.const 8
                i32.add
                f32.load
                local.get 13
                f32.mul
                local.set 35
                local.get 8
                i32.const 4
                i32.add
                f32.load
                local.get 12
                f32.mul
                local.set 33
              end
              block  ;; label = @6
                local.get 18
                i32.eqz
                br_if 0 (;@6;)
                local.get 1
                local.get 9
                i32.const 2
                i32.shl
                i32.add
                local.tee 9
                f32.load
                local.set 36
                local.get 9
                i32.const 8
                i32.add
                f32.load
                local.set 37
                local.get 9
                i32.const 4
                i32.add
                f32.load
                local.set 38
                block  ;; label = @7
                  block  ;; label = @8
                    local.get 7
                    br_if 0 (;@8;)
                    local.get 38
                    local.set 34
                    local.get 37
                    local.set 39
                    br 1 (;@7;)
                  end
                  local.get 7
                  f32.load offset=24
                  local.get 38
                  f32.mul
                  local.get 7
                  f32.load offset=8
                  local.get 36
                  f32.mul
                  f32.add
                  local.get 7
                  f32.load offset=40
                  local.get 37
                  f32.mul
                  f32.add
                  local.set 39
                  local.get 7
                  f32.load offset=20
                  local.get 38
                  f32.mul
                  local.get 7
                  f32.load offset=4
                  local.get 36
                  f32.mul
                  f32.add
                  local.get 7
                  f32.load offset=36
                  local.get 37
                  f32.mul
                  f32.add
                  local.set 34
                  local.get 7
                  f32.load offset=16
                  local.get 38
                  f32.mul
                  local.get 7
                  f32.load
                  local.get 36
                  f32.mul
                  f32.add
                  local.get 7
                  f32.load offset=32
                  local.get 37
                  f32.mul
                  f32.add
                  local.set 36
                end
                f32.const 0x1p+0 (;=1;)
                local.get 34
                f32.const 0x1.76c8b4p-1 (;=0.732;)
                f32.mul
                local.get 36
                f32.const -0x1.2b851ep-1 (;=-0.585;)
                f32.mul
                f32.add
                local.get 39
                f32.const 0x1.6147aep-2 (;=0.345;)
                f32.mul
                f32.add
                local.tee 36
                local.get 36
                f32.const 0x1p+0 (;=1;)
                f32.gt
                select
                f32.const 0x0p+0 (;=0;)
                f32.max
                local.tee 36
                f32.const 0x1.e147aep-2 (;=0.47;)
                f32.mul
                f32.const 0x1.439582p-1 (;=0.632;)
                f32.add
                local.get 24
                local.get 36
                f32.const -0x1.70a3d8p-2 (;=-0.36;)
                f32.mul
                f32.const -0x1.1eb852p-3 (;=-0.14;)
                f32.add
                f32.mul
                f32.add
                local.get 35
                f32.mul
                local.set 35
                local.get 34
                f32.const 0x1.99999ap-5 (;=0.05;)
                f32.mul
                f32.const 0x1.fbe76cp-2 (;=0.496;)
                f32.add
                local.get 36
                f32.const 0x1.47ae14p-1 (;=0.64;)
                f32.mul
                f32.add
                local.get 24
                local.get 36
                f32.const -0x1.5c28f6p-3 (;=-0.17;)
                f32.mul
                f32.const -0x1.c49ba6p-3 (;=-0.221;)
                f32.add
                f32.mul
                f32.add
                local.get 33
                f32.mul
                local.set 33
                local.get 34
                f32.const 0x1.99999ap-4 (;=0.1;)
                f32.mul
                f32.const 0x1.9ba5e4p-2 (;=0.402;)
                f32.add
                local.get 36
                f32.const 0x1.851eb8p-1 (;=0.76;)
                f32.mul
                f32.add
                local.get 36
                f32.const 0x1.851eb8p-2 (;=0.38;)
                f32.mul
                f32.const -0x1.99999ap-3 (;=-0.2;)
                f32.add
                local.get 24
                f32.mul
                f32.add
                local.get 15
                f32.mul
                local.set 15
              end
              i32.const 0
              local.get 33
              f32.sqrt
              f32.const 0x1.fep+7 (;=255;)
              f32.mul
              f32.store offset=34623808
              i32.const 0
              local.get 15
              f32.sqrt
              f32.const 0x1.fep+7 (;=255;)
              f32.mul
              f32.store offset=34623804
              i32.const 0
              local.get 35
              f32.sqrt
              f32.const 0x1.fep+7 (;=255;)
              f32.mul
              f32.store offset=34623812
              local.get 31
              br_if 1 (;@4;)
            end
            local.get 14
            i32.const 64
            i32.add
            i32.const 8
            i32.add
            local.get 14
            i64.load offset=456
            i64.store
            local.get 14
            i32.const 64
            i32.add
            i32.const 24
            i32.add
            local.get 14
            i32.const 448
            i32.add
            i32.const 24
            i32.add
            i64.load
            i64.store
            local.get 14
            i32.const 64
            i32.add
            i32.const 16
            i32.add
            local.get 14
            i32.const 448
            i32.add
            i32.const 16
            i32.add
            i64.load
            i64.store
            local.get 14
            local.get 14
            i64.load offset=448
            i64.store offset=64
            local.get 14
            i32.const 32
            i32.add
            i32.const 8
            i32.add
            local.get 20
            i32.const 8
            i32.add
            i64.load align=4
            i64.store
            local.get 14
            i32.const 32
            i32.add
            i32.const 16
            i32.add
            local.get 20
            i32.const 16
            i32.add
            i64.load align=4
            i64.store
            local.get 14
            i32.const 32
            i32.add
            i32.const 24
            i32.add
            local.get 20
            i32.const 24
            i32.add
            i64.load align=4
            i64.store
            local.get 14
            local.get 20
            i64.load align=4
            i64.store offset=32
            local.get 14
            i32.const 8
            i32.add
            local.get 19
            i32.const 8
            i32.add
            i64.load align=4
            i64.store
            local.get 14
            i32.const 16
            i32.add
            local.get 19
            i32.const 16
            i32.add
            i64.load align=4
            i64.store
            local.get 14
            i32.const 24
            i32.add
            local.get 19
            i32.const 24
            i32.add
            i64.load align=4
            i64.store
            local.get 14
            local.get 19
            i64.load align=4
            i64.store
            local.get 14
            i32.const 64
            i32.add
            local.get 14
            i32.const 32
            i32.add
            local.get 14
            call $drawTri
            br 1 (;@3;)
          end
          i32.const 1
          local.set 29
          i32.const 0
          local.set 30
          i32.const 0
          local.set 32
          loop  ;; label = @4
            local.get 14
            i32.const 448
            i32.add
            local.get 30
            i32.add
            local.tee 9
            i32.const 28
            i32.add
            f32.load
            local.set 33
            local.get 9
            i32.const 24
            i32.add
            f32.load
            local.set 35
            local.get 9
            i32.const 20
            i32.add
            f32.load
            local.set 36
            local.get 9
            i32.const 16
            i32.add
            f32.load
            local.set 34
            local.get 9
            i32.const 12
            i32.add
            f32.load
            local.set 37
            local.get 9
            i32.const 4
            i32.add
            f32.load
            local.set 38
            local.get 14
            i32.const 448
            i32.add
            i32.const 0
            local.get 29
            local.get 30
            i32.const 64
            i32.eq
            select
            i32.const 5
            i32.shl
            i32.add
            local.tee 8
            f32.load offset=8
            local.set 39
            local.get 9
            f32.load
            local.set 40
            block  ;; label = @5
              local.get 9
              i32.const 8
              i32.add
              f32.load
              local.tee 15
              f32.const 0x1.5c28f6p-3 (;=0.17;)
              f32.lt
              br_if 0 (;@5;)
              local.get 14
              i32.const 288
              i32.add
              local.get 32
              i32.const 5
              i32.shl
              i32.add
              local.tee 9
              local.get 33
              f32.store offset=28
              local.get 9
              local.get 35
              f32.store offset=24
              local.get 9
              local.get 36
              f32.store offset=20
              local.get 9
              local.get 34
              f32.store offset=16
              local.get 9
              local.get 37
              f32.store offset=12
              local.get 9
              local.get 15
              f32.store offset=8
              local.get 9
              local.get 38
              f32.store offset=4
              local.get 9
              local.get 40
              f32.store
              local.get 32
              i32.const 1
              i32.add
              local.set 32
            end
            block  ;; label = @5
              local.get 15
              f32.const 0x1.5c28f6p-3 (;=0.17;)
              f32.ge
              local.get 39
              f32.const 0x1.5c28f6p-3 (;=0.17;)
              f32.lt
              i32.xor
              br_if 0 (;@5;)
              local.get 8
              f32.load offset=28
              local.set 41
              local.get 8
              f32.load offset=24
              local.set 42
              local.get 8
              f32.load offset=20
              local.set 43
              local.get 8
              f32.load offset=16
              local.set 44
              local.get 8
              f32.load offset=12
              local.set 45
              local.get 8
              f32.load offset=4
              local.set 46
              local.get 8
              f32.load
              local.set 47
              local.get 14
              i32.const 288
              i32.add
              local.get 32
              i32.const 5
              i32.shl
              i32.add
              local.tee 9
              i32.const 1043207291
              i32.store offset=8
              local.get 9
              local.get 41
              local.get 33
              f32.sub
              f32.const 0x1.5c28f6p-3 (;=0.17;)
              local.get 15
              f32.sub
              local.get 39
              local.get 15
              f32.sub
              f32.div
              local.tee 15
              f32.mul
              local.get 33
              f32.add
              f32.store offset=28
              local.get 9
              local.get 42
              local.get 35
              f32.sub
              local.get 15
              f32.mul
              local.get 35
              f32.add
              f32.store offset=24
              local.get 9
              local.get 43
              local.get 36
              f32.sub
              local.get 15
              f32.mul
              local.get 36
              f32.add
              f32.store offset=20
              local.get 9
              local.get 44
              local.get 34
              f32.sub
              local.get 15
              f32.mul
              local.get 34
              f32.add
              f32.store offset=16
              local.get 9
              local.get 45
              local.get 37
              f32.sub
              local.get 15
              f32.mul
              local.get 37
              f32.add
              f32.store offset=12
              local.get 9
              local.get 15
              local.get 46
              local.get 38
              f32.sub
              f32.mul
              local.get 38
              f32.add
              f32.store offset=4
              local.get 9
              local.get 15
              local.get 47
              local.get 40
              f32.sub
              f32.mul
              local.get 40
              f32.add
              f32.store
              local.get 32
              i32.const 1
              i32.add
              local.set 32
            end
            local.get 29
            i32.const 1
            i32.add
            local.set 29
            local.get 30
            i32.const 32
            i32.add
            local.tee 30
            i32.const 96
            i32.ne
            br_if 0 (;@4;)
          end
          local.get 32
          i32.const 2
          i32.le_s
          br_if 0 (;@3;)
          local.get 14
          i32.const 256
          i32.add
          i32.const 8
          i32.add
          local.get 14
          i64.load offset=296
          i64.store
          local.get 14
          i32.const 256
          i32.add
          i32.const 24
          i32.add
          local.get 14
          i32.const 288
          i32.add
          i32.const 24
          i32.add
          local.tee 9
          i64.load
          i64.store
          local.get 14
          i32.const 256
          i32.add
          i32.const 16
          i32.add
          local.get 14
          i32.const 288
          i32.add
          i32.const 16
          i32.add
          local.tee 8
          i64.load
          i64.store
          local.get 14
          local.get 14
          i64.load offset=288
          i64.store offset=256
          local.get 14
          i32.const 224
          i32.add
          i32.const 8
          i32.add
          local.get 23
          i32.const 8
          i32.add
          i64.load align=4
          i64.store
          local.get 14
          i32.const 224
          i32.add
          i32.const 16
          i32.add
          local.get 23
          i32.const 16
          i32.add
          i64.load align=4
          i64.store
          local.get 14
          i32.const 224
          i32.add
          i32.const 24
          i32.add
          local.get 23
          i32.const 24
          i32.add
          i64.load align=4
          i64.store
          local.get 14
          local.get 23
          i64.load align=4
          i64.store offset=224
          local.get 14
          i32.const 192
          i32.add
          i32.const 8
          i32.add
          local.get 22
          i32.const 8
          i32.add
          local.tee 30
          i64.load align=4
          i64.store
          local.get 14
          i32.const 192
          i32.add
          i32.const 16
          i32.add
          local.get 22
          i32.const 16
          i32.add
          local.tee 29
          i64.load align=4
          i64.store
          local.get 14
          i32.const 192
          i32.add
          i32.const 24
          i32.add
          local.get 22
          i32.const 24
          i32.add
          local.tee 28
          i64.load align=4
          i64.store
          local.get 14
          local.get 22
          i64.load align=4
          i64.store offset=192
          local.get 14
          i32.const 256
          i32.add
          local.get 14
          i32.const 224
          i32.add
          local.get 14
          i32.const 192
          i32.add
          call $drawTri
          local.get 32
          i32.const 4
          i32.ne
          br_if 0 (;@3;)
          local.get 14
          i32.const 160
          i32.add
          i32.const 8
          i32.add
          local.get 14
          i64.load offset=296
          i64.store
          local.get 14
          i32.const 160
          i32.add
          i32.const 24
          i32.add
          local.get 9
          i64.load
          i64.store
          local.get 14
          i32.const 160
          i32.add
          i32.const 16
          i32.add
          local.get 8
          i64.load
          i64.store
          local.get 14
          local.get 14
          i64.load offset=288
          i64.store offset=160
          local.get 14
          i32.const 128
          i32.add
          i32.const 8
          i32.add
          local.get 30
          i64.load align=4
          i64.store
          local.get 14
          i32.const 128
          i32.add
          i32.const 16
          i32.add
          local.get 29
          i64.load align=4
          i64.store
          local.get 14
          i32.const 128
          i32.add
          i32.const 24
          i32.add
          local.get 28
          i64.load align=4
          i64.store
          local.get 14
          local.get 22
          i64.load align=4
          i64.store offset=128
          local.get 14
          i32.const 96
          i32.add
          i32.const 8
          i32.add
          local.get 21
          i32.const 8
          i32.add
          i64.load align=4
          i64.store
          local.get 14
          i32.const 96
          i32.add
          i32.const 16
          i32.add
          local.get 21
          i32.const 16
          i32.add
          i64.load align=4
          i64.store
          local.get 14
          i32.const 96
          i32.add
          i32.const 24
          i32.add
          local.get 21
          i32.const 24
          i32.add
          i64.load align=4
          i64.store
          local.get 14
          local.get 21
          i64.load align=4
          i64.store offset=96
          local.get 14
          i32.const 160
          i32.add
          local.get 14
          i32.const 128
          i32.add
          local.get 14
          i32.const 96
          i32.add
          call $drawTri
        end
        local.get 25
        i32.const 12
        i32.add
        local.set 25
        local.get 26
        i32.const 3
        i32.add
        local.tee 26
        local.get 5
        i32.lt_s
        br_if 0 (;@2;)
      end
    end
    local.get 14
    i32.const 576
    i32.add
    global.set $__stack_pointer)
  (func $drawTri (type 3) (param i32 i32 i32)
    (local f32 i32 f32 f32 f32 f32 f32 f32 f32 f32 f32 i32 f32 f32 f32 f32 i32 i32 f32 i32 i32 i32 i32 i32 i32 f32 f32 f32 f32 i32 i32 i32 f32 f32 f32 f32 f32 f32 i32 i32 i32 i32 i32 i32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 i32 i32 f32 f32 f32 f32)
    local.get 0
    f32.load offset=8
    local.set 3
    block  ;; label = @1
      block  ;; label = @2
        i32.const 0
        i32.load offset=34623792
        local.tee 4
        i32.eqz
        br_if 0 (;@2;)
        local.get 2
        f32.load offset=4
        local.set 5
        local.get 2
        f32.load
        local.set 6
        local.get 1
        f32.load offset=4
        local.set 7
        local.get 1
        f32.load
        local.set 8
        local.get 0
        f32.load offset=4
        local.set 9
        local.get 0
        f32.load
        local.set 10
        local.get 2
        f32.load offset=8
        local.set 11
        local.get 1
        f32.load offset=8
        local.set 12
        br 1 (;@1;)
      end
      i32.const 0
      i32.load offset=1069316
      f32.convert_i32_s
      f32.const 0x1p-1 (;=0.5;)
      f32.mul
      local.tee 7
      local.get 0
      f32.load offset=4
      f32.const 0x1p+0 (;=1;)
      local.get 3
      f32.div
      local.tee 3
      f32.mul
      i32.const 0
      f32.load offset=1069320
      local.tee 8
      f32.mul
      f32.sub
      local.set 9
      local.get 0
      f32.load
      local.get 3
      f32.mul
      local.get 8
      f32.mul
      i32.const 0
      i32.load offset=1069312
      f32.convert_i32_s
      f32.const 0x1p-1 (;=0.5;)
      f32.mul
      local.tee 13
      f32.add
      local.set 10
      local.get 7
      local.get 2
      f32.load offset=4
      f32.const 0x1p+0 (;=1;)
      local.get 2
      f32.load offset=8
      f32.div
      local.tee 11
      f32.mul
      local.get 8
      f32.mul
      f32.sub
      local.set 5
      local.get 2
      f32.load
      local.get 11
      f32.mul
      local.get 8
      f32.mul
      local.get 13
      f32.add
      local.set 6
      local.get 7
      local.get 1
      f32.load offset=4
      f32.const 0x1p+0 (;=1;)
      local.get 1
      f32.load offset=8
      f32.div
      local.tee 12
      f32.mul
      local.get 8
      f32.mul
      f32.sub
      local.set 7
      local.get 1
      f32.load
      local.get 12
      f32.mul
      local.get 8
      f32.mul
      local.get 13
      f32.add
      local.set 8
    end
    block  ;; label = @1
      i32.const 0
      i32.load offset=34623800
      local.tee 14
      i32.const 1
      i32.and
      local.get 4
      i32.or
      i32.eqz
      local.get 5
      local.get 9
      f32.sub
      local.tee 15
      local.get 8
      local.get 10
      f32.sub
      local.tee 16
      f32.mul
      local.get 7
      local.get 9
      f32.sub
      local.tee 17
      local.get 6
      local.get 10
      f32.sub
      local.tee 18
      f32.mul
      f32.sub
      local.tee 13
      f32.const 0x0p+0 (;=0;)
      f32.ge
      i32.and
      br_if 0 (;@1;)
      local.get 13
      f32.abs
      f32.const 0x1.89374cp-6 (;=0.024;)
      f32.lt
      br_if 0 (;@1;)
      i32.const 2048
      i32.const 0
      i32.load offset=1069312
      local.get 4
      select
      local.tee 19
      i32.const -1
      i32.add
      local.set 20
      block  ;; label = @2
        block  ;; label = @3
          local.get 10
          local.get 8
          local.get 6
          f32.max
          f32.max
          local.tee 21
          f32.abs
          f32.const 0x1p+31 (;=2.14748e+09;)
          f32.lt
          i32.eqz
          br_if 0 (;@3;)
          local.get 21
          i32.trunc_f32_s
          local.set 22
          br 1 (;@2;)
        end
        i32.const -2147483648
        local.set 22
      end
      local.get 20
      local.get 22
      i32.lt_s
      local.set 23
      block  ;; label = @2
        block  ;; label = @3
          local.get 10
          local.get 8
          local.get 6
          f32.min
          f32.min
          f32.floor
          local.tee 6
          f32.abs
          f32.const 0x1p+31 (;=2.14748e+09;)
          f32.lt
          i32.eqz
          br_if 0 (;@3;)
          local.get 6
          i32.trunc_f32_s
          local.set 24
          br 1 (;@2;)
        end
        i32.const -2147483648
        local.set 24
      end
      local.get 20
      local.get 22
      local.get 23
      select
      local.set 22
      local.get 24
      i32.const 0
      local.get 24
      i32.const 0
      i32.gt_s
      select
      local.set 25
      i32.const 0
      i32.load offset=1069316
      local.set 26
      block  ;; label = @2
        block  ;; label = @3
          local.get 9
          local.get 7
          local.get 5
          f32.max
          f32.max
          local.tee 6
          f32.abs
          f32.const 0x1p+31 (;=2.14748e+09;)
          f32.lt
          i32.eqz
          br_if 0 (;@3;)
          local.get 6
          i32.trunc_f32_s
          local.set 24
          br 1 (;@2;)
        end
        i32.const -2147483648
        local.set 24
      end
      local.get 25
      local.get 22
      i32.gt_s
      local.set 23
      block  ;; label = @2
        block  ;; label = @3
          local.get 9
          local.get 7
          local.get 5
          f32.min
          f32.min
          f32.floor
          local.tee 5
          f32.abs
          f32.const 0x1p+31 (;=2.14748e+09;)
          f32.lt
          i32.eqz
          br_if 0 (;@3;)
          local.get 5
          i32.trunc_f32_s
          local.set 20
          br 1 (;@2;)
        end
        i32.const -2147483648
        local.set 20
      end
      local.get 23
      br_if 0 (;@1;)
      local.get 20
      i32.const 0
      local.get 20
      i32.const 0
      i32.gt_s
      select
      local.tee 20
      i32.const 3071
      local.get 26
      i32.const -1
      i32.add
      local.get 4
      select
      local.tee 23
      local.get 24
      local.get 23
      local.get 24
      i32.lt_s
      select
      local.tee 27
      i32.gt_s
      br_if 0 (;@1;)
      f32.const 0x1p+0 (;=1;)
      local.get 13
      f32.div
      local.tee 5
      local.get 17
      f32.neg
      f32.mul
      local.tee 6
      f32.const 0x1p-1 (;=0.5;)
      local.get 10
      f32.sub
      local.get 25
      f32.convert_i32_s
      f32.add
      local.tee 10
      f32.mul
      local.set 17
      f32.const 0x1p-1 (;=0.5;)
      local.get 9
      f32.sub
      local.get 20
      f32.convert_i32_s
      f32.add
      local.tee 9
      local.get 5
      local.get 16
      f32.mul
      local.tee 28
      f32.mul
      local.set 21
      local.get 5
      local.get 15
      f32.mul
      local.tee 7
      local.get 10
      f32.mul
      local.set 29
      local.get 9
      local.get 5
      local.get 18
      f32.neg
      f32.mul
      local.tee 30
      f32.mul
      local.set 31
      local.get 2
      f32.load offset=16
      local.set 8
      local.get 2
      f32.load offset=12
      local.set 13
      local.get 1
      f32.load offset=16
      local.set 15
      local.get 1
      f32.load offset=12
      local.set 16
      local.get 0
      f32.load offset=16
      local.set 9
      local.get 0
      f32.load offset=12
      local.set 10
      i32.const 0
      i32.load offset=34623796
      local.tee 32
      i32.const 144
      i32.mul
      local.tee 23
      i32.const 1048576
      i32.add
      local.set 26
      local.get 23
      i32.const 1048584
      i32.add
      i32.load
      local.set 24
      local.get 23
      i32.const 1048580
      i32.add
      i32.load
      local.set 33
      block  ;; label = @2
        local.get 14
        i32.const 8
        i32.and
        local.tee 34
        br_if 0 (;@2;)
        local.get 32
        i32.eqz
        br_if 0 (;@2;)
        i32.const 0
        local.set 23
        block  ;; label = @3
          local.get 24
          f32.convert_i32_s
          local.get 33
          f32.convert_i32_s
          f32.mul
          local.get 8
          local.get 9
          f32.sub
          local.get 16
          local.get 10
          f32.sub
          f32.mul
          local.get 10
          local.get 13
          f32.sub
          local.get 15
          local.get 9
          f32.sub
          f32.mul
          f32.add
          local.get 5
          f32.mul
          f32.abs
          f32.mul
          local.tee 5
          f32.const 0x1.933334p+1 (;=3.15;)
          f32.le
          br_if 0 (;@3;)
          local.get 32
          i32.const 144
          i32.mul
          i32.const 1048588
          i32.add
          i32.load
          i32.eqz
          br_if 0 (;@3;)
          i32.const 1
          local.set 23
          local.get 5
          f32.const 0x1p-2 (;=0.25;)
          f32.mul
          f32.const 0x1.933334p+1 (;=3.15;)
          f32.le
          br_if 0 (;@3;)
          local.get 32
          i32.const 144
          i32.mul
          i32.const 1048600
          i32.add
          i32.load
          i32.eqz
          br_if 0 (;@3;)
          i32.const 2
          local.set 23
          local.get 5
          f32.const 0x1p-4 (;=0.0625;)
          f32.mul
          f32.const 0x1.933334p+1 (;=3.15;)
          f32.le
          br_if 0 (;@3;)
          local.get 32
          i32.const 144
          i32.mul
          i32.const 1048612
          i32.add
          i32.load
          i32.eqz
          br_if 0 (;@3;)
          i32.const 3
          local.set 23
          local.get 5
          f32.const 0x1p-6 (;=0.015625;)
          f32.mul
          f32.const 0x1.933334p+1 (;=3.15;)
          f32.le
          br_if 0 (;@3;)
          local.get 32
          i32.const 144
          i32.mul
          i32.const 1048624
          i32.add
          i32.load
          i32.eqz
          br_if 0 (;@3;)
          i32.const 4
          local.set 23
          local.get 5
          f32.const 0x1p-8 (;=0.00390625;)
          f32.mul
          f32.const 0x1.933334p+1 (;=3.15;)
          f32.le
          br_if 0 (;@3;)
          local.get 32
          i32.const 144
          i32.mul
          i32.const 1048636
          i32.add
          i32.load
          i32.eqz
          br_if 0 (;@3;)
          i32.const 5
          local.set 23
          local.get 5
          f32.const 0x1p-10 (;=0.000976562;)
          f32.mul
          f32.const 0x1.933334p+1 (;=3.15;)
          f32.le
          br_if 0 (;@3;)
          local.get 32
          i32.const 144
          i32.mul
          i32.const 1048648
          i32.add
          i32.load
          i32.eqz
          br_if 0 (;@3;)
          i32.const 6
          local.set 23
          local.get 5
          f32.const 0x1p-12 (;=0.000244141;)
          f32.mul
          f32.const 0x1.933334p+1 (;=3.15;)
          f32.le
          br_if 0 (;@3;)
          i32.const 7
          i32.const 6
          local.get 32
          i32.const 144
          i32.mul
          i32.const 1048660
          i32.add
          i32.load
          select
          local.set 23
        end
        local.get 32
        i32.const 144
        i32.mul
        local.get 23
        i32.const 12
        i32.mul
        i32.add
        local.tee 23
        i32.const 1048576
        i32.add
        local.set 26
        local.get 23
        i32.const 1048584
        i32.add
        i32.load
        local.set 24
        local.get 23
        i32.const 1048580
        i32.add
        i32.load
        local.set 33
      end
      local.get 21
      local.get 17
      f32.add
      local.set 18
      local.get 31
      local.get 29
      f32.add
      local.set 21
      local.get 8
      local.get 11
      f32.mul
      local.set 35
      local.get 13
      local.get 11
      f32.mul
      local.set 36
      local.get 15
      local.get 12
      f32.mul
      local.set 37
      local.get 16
      local.get 12
      f32.mul
      local.set 38
      local.get 9
      local.get 3
      f32.mul
      local.set 39
      local.get 10
      local.get 3
      f32.mul
      local.set 40
      local.get 19
      i32.const 2
      i32.shl
      local.set 41
      local.get 14
      i32.const 4
      i32.and
      local.set 42
      local.get 14
      i32.const 2
      i32.and
      local.set 43
      local.get 33
      i32.const -1
      i32.add
      local.set 44
      local.get 24
      i32.const -1
      i32.add
      local.set 45
      local.get 22
      local.get 25
      i32.sub
      i32.const 1
      i32.add
      local.set 46
      i32.const 0
      f32.load offset=34623812
      local.tee 29
      f32.const 0x1.0100fep-8 (;=0.00392157;)
      f32.mul
      local.set 47
      i32.const 0
      f32.load offset=34623808
      local.tee 31
      f32.const 0x1.0100fep-8 (;=0.00392157;)
      f32.mul
      local.set 48
      i32.const 0
      f32.load offset=34623804
      local.tee 49
      f32.const 0x1.0100fep-8 (;=0.00392157;)
      f32.mul
      local.set 50
      local.get 2
      f32.load offset=24
      local.tee 9
      local.get 11
      f32.mul
      local.set 51
      local.get 1
      f32.load offset=24
      local.tee 10
      local.get 12
      f32.mul
      local.set 52
      local.get 0
      f32.load offset=24
      local.tee 5
      local.get 3
      f32.mul
      local.set 53
      local.get 25
      local.get 19
      local.get 20
      i32.mul
      i32.add
      i32.const 2
      i32.shl
      local.set 23
      i32.const 0
      f32.load offset=1069332
      f32.const 0x1.6f0068p-11 (;=0.0007;)
      f32.mul
      f32.const 0x1.64840ep-10 (;=0.00136;)
      f32.add
      local.set 54
      local.get 2
      f32.load offset=28
      local.get 9
      f32.const 0x1.e24dd2p-2 (;=0.471;)
      f32.mul
      f32.sub
      local.get 11
      local.get 11
      f32.add
      f32.mul
      local.set 55
      local.get 1
      f32.load offset=28
      local.get 10
      f32.const 0x1.e24dd2p-2 (;=0.471;)
      f32.mul
      f32.sub
      local.get 12
      local.get 12
      f32.add
      f32.mul
      local.set 56
      local.get 0
      f32.load offset=28
      local.get 5
      f32.const 0x1.e24dd2p-2 (;=0.471;)
      f32.mul
      f32.sub
      local.get 3
      local.get 3
      f32.add
      f32.mul
      local.set 57
      local.get 9
      f32.const 0x1.99999ap-1 (;=0.8;)
      f32.mul
      local.get 2
      f32.load offset=20
      f32.add
      local.tee 9
      local.get 9
      f32.add
      f32.const 0x1p+7 (;=128;)
      f32.add
      local.get 11
      f32.mul
      local.set 58
      local.get 10
      f32.const 0x1.99999ap-1 (;=0.8;)
      f32.mul
      local.get 1
      f32.load offset=20
      f32.add
      local.tee 9
      local.get 9
      f32.add
      f32.const 0x1p+7 (;=128;)
      f32.add
      local.get 12
      f32.mul
      local.set 59
      local.get 5
      f32.const 0x1.99999ap-1 (;=0.8;)
      f32.mul
      local.get 0
      f32.load offset=20
      f32.add
      local.tee 9
      local.get 9
      f32.add
      f32.const 0x1p+7 (;=128;)
      f32.add
      local.get 3
      f32.mul
      local.set 60
      i32.const 0
      f32.load offset=1069344
      local.set 61
      i32.const 0
      f32.load offset=1069340
      local.set 62
      i32.const 0
      f32.load offset=1069336
      local.set 63
      local.get 33
      f32.convert_i32_s
      local.set 64
      local.get 24
      f32.convert_i32_s
      local.set 65
      local.get 26
      i32.load
      local.set 66
      loop  ;; label = @2
        local.get 20
        local.tee 26
        local.get 19
        i32.mul
        local.set 22
        i32.const 0
        local.set 0
        local.get 23
        local.set 20
        local.get 46
        local.set 1
        local.get 21
        local.set 9
        local.get 18
        local.set 10
        local.get 25
        local.set 2
        block  ;; label = @3
          loop  ;; label = @4
            local.get 0
            local.set 14
            block  ;; label = @5
              block  ;; label = @6
                block  ;; label = @7
                  local.get 9
                  f32.const -0x1.a36e2ep-16 (;=-2.5e-05;)
                  f32.lt
                  br_if 0 (;@7;)
                  local.get 10
                  f32.const -0x1.a36e2ep-16 (;=-2.5e-05;)
                  f32.lt
                  br_if 0 (;@7;)
                  local.get 9
                  local.get 10
                  f32.add
                  local.tee 5
                  f32.const 0x1.0001a4p+0 (;=1.00003;)
                  f32.le
                  br_if 1 (;@6;)
                end
                i32.const 0
                local.set 0
                local.get 14
                i32.eqz
                br_if 1 (;@5;)
                br 3 (;@3;)
              end
              local.get 9
              local.get 12
              f32.mul
              local.get 10
              local.get 11
              f32.mul
              f32.add
              f32.const 0x1p+0 (;=1;)
              local.get 5
              f32.sub
              local.tee 8
              local.get 3
              f32.mul
              f32.add
              local.set 5
              block  ;; label = @6
                block  ;; label = @7
                  local.get 4
                  i32.eqz
                  br_if 0 (;@7;)
                  i32.const 1
                  local.set 0
                  local.get 20
                  i32.const 35148112
                  i32.add
                  f32.load
                  local.get 5
                  f32.lt
                  i32.eqz
                  br_if 2 (;@5;)
                  local.get 2
                  local.get 22
                  i32.add
                  i32.const 2
                  i32.shl
                  i32.const 35148112
                  i32.add
                  local.set 14
                  br 1 (;@6;)
                end
                i32.const 1
                local.set 0
                local.get 5
                local.get 20
                i32.const 1069360
                i32.add
                local.tee 14
                f32.load
                f32.le
                br_if 1 (;@5;)
                f32.const 0x1p+0 (;=1;)
                local.get 5
                f32.div
                local.set 13
                local.get 29
                local.set 15
                local.get 31
                local.set 16
                local.get 49
                local.set 17
                block  ;; label = @7
                  local.get 32
                  i32.eqz
                  br_if 0 (;@7;)
                  block  ;; label = @8
                    block  ;; label = @9
                      local.get 13
                      local.get 38
                      local.get 9
                      f32.mul
                      local.get 36
                      local.get 10
                      f32.mul
                      f32.add
                      local.get 40
                      local.get 8
                      f32.mul
                      f32.add
                      f32.mul
                      local.tee 15
                      local.get 15
                      f32.floor
                      f32.sub
                      local.get 64
                      f32.mul
                      local.tee 15
                      f32.abs
                      f32.const 0x1p+31 (;=2.14748e+09;)
                      f32.lt
                      i32.eqz
                      br_if 0 (;@9;)
                      local.get 15
                      i32.trunc_f32_s
                      local.set 24
                      br 1 (;@8;)
                    end
                    i32.const -2147483648
                    local.set 24
                  end
                  local.get 44
                  local.get 24
                  local.get 44
                  local.get 24
                  i32.lt_s
                  select
                  i32.const 2
                  i32.shl
                  local.set 67
                  block  ;; label = @8
                    block  ;; label = @9
                      f32.const 0x1p+0 (;=1;)
                      local.get 13
                      local.get 37
                      local.get 9
                      f32.mul
                      local.get 35
                      local.get 10
                      f32.mul
                      f32.add
                      local.get 39
                      local.get 8
                      f32.mul
                      f32.add
                      f32.mul
                      local.tee 15
                      f32.sub
                      local.get 15
                      f32.floor
                      f32.add
                      local.get 65
                      f32.mul
                      local.tee 15
                      f32.abs
                      f32.const 0x1p+31 (;=2.14748e+09;)
                      f32.lt
                      i32.eqz
                      br_if 0 (;@9;)
                      local.get 15
                      i32.trunc_f32_s
                      local.set 24
                      br 1 (;@8;)
                    end
                    i32.const -2147483648
                    local.set 24
                  end
                  local.get 66
                  local.get 45
                  local.get 24
                  local.get 45
                  local.get 24
                  i32.lt_s
                  select
                  local.get 33
                  i32.mul
                  i32.const 2
                  i32.shl
                  i32.add
                  local.get 67
                  i32.add
                  i32.load
                  local.tee 24
                  i32.const 1426063360
                  i32.lt_u
                  br_if 2 (;@5;)
                  local.get 50
                  local.get 24
                  i32.const 255
                  i32.and
                  f32.convert_i32_u
                  f32.mul
                  local.set 17
                  local.get 47
                  local.get 24
                  i32.const 16
                  i32.shr_u
                  i32.const 255
                  i32.and
                  f32.convert_i32_u
                  f32.mul
                  local.set 15
                  local.get 48
                  local.get 24
                  i32.const 8
                  i32.shr_u
                  i32.const 255
                  i32.and
                  f32.convert_i32_u
                  f32.mul
                  local.set 16
                end
                block  ;; label = @7
                  local.get 43
                  i32.eqz
                  br_if 0 (;@7;)
                  block  ;; label = @8
                    block  ;; label = @9
                      local.get 13
                      local.get 59
                      local.get 9
                      f32.mul
                      local.get 58
                      local.get 10
                      f32.mul
                      f32.add
                      local.get 60
                      local.get 8
                      f32.mul
                      f32.add
                      f32.mul
                      local.tee 68
                      f32.abs
                      f32.const 0x1p+31 (;=2.14748e+09;)
                      f32.lt
                      i32.eqz
                      br_if 0 (;@9;)
                      local.get 68
                      i32.trunc_f32_s
                      local.set 24
                      br 1 (;@8;)
                    end
                    i32.const -2147483648
                    local.set 24
                  end
                  local.get 24
                  i32.const -1
                  i32.add
                  i32.const 2045
                  i32.gt_u
                  local.set 67
                  block  ;; label = @8
                    block  ;; label = @9
                      local.get 56
                      local.get 9
                      f32.mul
                      local.get 55
                      local.get 10
                      f32.mul
                      f32.add
                      local.get 57
                      local.get 8
                      f32.mul
                      f32.add
                      local.get 13
                      f32.mul
                      local.tee 69
                      f32.abs
                      f32.const 0x1p+31 (;=2.14748e+09;)
                      f32.lt
                      i32.eqz
                      br_if 0 (;@9;)
                      local.get 69
                      i32.trunc_f32_s
                      local.set 0
                      br 1 (;@8;)
                    end
                    i32.const -2147483648
                    local.set 0
                  end
                  local.get 67
                  br_if 0 (;@7;)
                  local.get 0
                  i32.const 1
                  i32.lt_s
                  br_if 0 (;@7;)
                  local.get 0
                  i32.const 3070
                  i32.gt_s
                  br_if 0 (;@7;)
                  f32.const 0x1p+0 (;=1;)
                  f32.const 0x0p+0 (;=0;)
                  local.get 0
                  i32.const 11
                  i32.shl
                  local.get 24
                  i32.add
                  i32.const 2
                  i32.shl
                  local.tee 67
                  i32.const 35156304
                  i32.add
                  f32.load
                  local.get 13
                  local.get 52
                  local.get 9
                  f32.mul
                  local.get 51
                  local.get 10
                  f32.mul
                  f32.add
                  local.get 53
                  local.get 8
                  f32.mul
                  f32.add
                  f32.mul
                  f32.const 0x1.b851ecp-2 (;=0.43;)
                  f32.add
                  local.tee 8
                  f32.gt
                  select
                  local.tee 70
                  f32.const 0x1p+0 (;=1;)
                  f32.const 0x0p+0 (;=0;)
                  local.get 67
                  i32.const 35148116
                  i32.add
                  f32.load
                  local.get 8
                  f32.gt
                  select
                  f32.const 0x1p+0 (;=1;)
                  f32.const 0x0p+0 (;=0;)
                  local.get 67
                  i32.const 35148112
                  i32.add
                  f32.load
                  local.get 8
                  f32.gt
                  select
                  local.tee 71
                  f32.sub
                  local.get 68
                  local.get 24
                  f32.convert_i32_s
                  f32.sub
                  local.tee 68
                  f32.mul
                  local.get 71
                  f32.add
                  local.tee 71
                  f32.sub
                  f32.const 0x1p+0 (;=1;)
                  f32.const 0x0p+0 (;=0;)
                  local.get 67
                  i32.const 35156308
                  i32.add
                  f32.load
                  local.get 8
                  f32.gt
                  select
                  local.get 70
                  f32.sub
                  local.get 68
                  f32.mul
                  f32.add
                  local.get 69
                  local.get 0
                  f32.convert_i32_s
                  f32.sub
                  f32.mul
                  local.get 71
                  f32.add
                  local.tee 8
                  f32.const -0x1.2b020cp-3 (;=-0.146;)
                  f32.mul
                  f32.const 0x1p+0 (;=1;)
                  f32.add
                  local.get 15
                  f32.mul
                  local.set 15
                  local.get 8
                  f32.const -0x1.1fbe76p-2 (;=-0.281;)
                  f32.mul
                  f32.const 0x1p+0 (;=1;)
                  f32.add
                  local.get 16
                  f32.mul
                  local.set 16
                  local.get 8
                  f32.const -0x1.70a3d8p-2 (;=-0.36;)
                  f32.mul
                  f32.const 0x1p+0 (;=1;)
                  f32.add
                  local.get 17
                  f32.mul
                  local.set 17
                end
                i32.const 0
                local.set 0
                block  ;; label = @7
                  local.get 34
                  br_if 0 (;@7;)
                  block  ;; label = @8
                    block  ;; label = @9
                      f32.const 0x0p+0 (;=0;)
                      f32.const 0x1p+0 (;=1;)
                      f32.const 0x1p+0 (;=1;)
                      local.get 54
                      local.get 13
                      f32.mul
                      local.tee 8
                      local.get 8
                      f32.mul
                      local.tee 8
                      f32.const -0x1.570a3ep-1 (;=-0.67;)
                      f32.mul
                      f32.const 0x1p+0 (;=1;)
                      f32.sub
                      local.get 8
                      f32.mul
                      f32.const 0x1p+0 (;=1;)
                      f32.sub
                      f32.div
                      f32.const 0x1p+0 (;=1;)
                      f32.add
                      local.tee 8
                      local.get 8
                      f32.const 0x1p+0 (;=1;)
                      f32.gt
                      select
                      f32.const 0x0p+0 (;=0;)
                      f32.max
                      local.get 42
                      select
                      local.tee 8
                      local.get 62
                      local.get 16
                      f32.sub
                      f32.mul
                      local.get 16
                      f32.add
                      local.tee 13
                      f32.const 0x1.fep+7 (;=255;)
                      local.get 13
                      f32.const 0x1.fep+7 (;=255;)
                      f32.lt
                      select
                      f32.const 0x0p+0 (;=0;)
                      f32.max
                      local.tee 13
                      f32.abs
                      f32.const 0x1p+31 (;=2.14748e+09;)
                      f32.lt
                      i32.eqz
                      br_if 0 (;@9;)
                      local.get 13
                      i32.trunc_f32_s
                      local.set 0
                      br 1 (;@8;)
                    end
                    i32.const -2147483648
                    local.set 0
                  end
                  local.get 0
                  i32.const 8
                  i32.shl
                  local.set 0
                  block  ;; label = @8
                    block  ;; label = @9
                      local.get 8
                      local.get 63
                      local.get 17
                      f32.sub
                      f32.mul
                      local.get 17
                      f32.add
                      local.tee 13
                      f32.const 0x1.fep+7 (;=255;)
                      local.get 13
                      f32.const 0x1.fep+7 (;=255;)
                      f32.lt
                      select
                      f32.const 0x0p+0 (;=0;)
                      f32.max
                      local.tee 13
                      f32.abs
                      f32.const 0x1p+31 (;=2.14748e+09;)
                      f32.lt
                      i32.eqz
                      br_if 0 (;@9;)
                      local.get 13
                      i32.trunc_f32_s
                      local.set 24
                      br 1 (;@8;)
                    end
                    i32.const -2147483648
                    local.set 24
                  end
                  local.get 0
                  local.get 24
                  i32.or
                  local.set 0
                  block  ;; label = @8
                    block  ;; label = @9
                      local.get 8
                      local.get 61
                      local.get 15
                      f32.sub
                      f32.mul
                      local.get 15
                      f32.add
                      local.tee 8
                      f32.const 0x1.fep+7 (;=255;)
                      local.get 8
                      f32.const 0x1.fep+7 (;=255;)
                      f32.lt
                      select
                      f32.const 0x0p+0 (;=0;)
                      f32.max
                      local.tee 8
                      f32.abs
                      f32.const 0x1p+31 (;=2.14748e+09;)
                      f32.lt
                      i32.eqz
                      br_if 0 (;@9;)
                      local.get 8
                      i32.trunc_f32_s
                      local.set 24
                      br 1 (;@8;)
                    end
                    i32.const -2147483648
                    local.set 24
                  end
                  local.get 0
                  local.get 24
                  i32.const 16
                  i32.shl
                  i32.or
                  i32.const -16777216
                  i32.or
                  local.set 0
                end
                local.get 20
                i32.const 17846576
                i32.add
                local.get 0
                i32.store
              end
              local.get 14
              local.get 5
              f32.store
              i32.const 1
              local.set 0
            end
            local.get 20
            i32.const 4
            i32.add
            local.set 20
            local.get 10
            local.get 6
            f32.add
            local.set 10
            local.get 9
            local.get 7
            f32.add
            local.set 9
            local.get 2
            i32.const 1
            i32.add
            local.set 2
            local.get 1
            i32.const -1
            i32.add
            local.tee 1
            br_if 0 (;@4;)
          end
        end
        local.get 23
        local.get 41
        i32.add
        local.set 23
        local.get 18
        local.get 28
        f32.add
        local.set 18
        local.get 21
        local.get 30
        f32.add
        local.set 21
        local.get 26
        i32.const 1
        i32.add
        local.set 20
        local.get 26
        local.get 27
        i32.ne
        br_if 0 (;@2;)
      end
    end)
  (func $finish (type 4) (param i32 i32)
    (local i32 i32 i32 i32 i32 i32 i32 i32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 i32 i32 i32 i32 f32 f32 f32 i32 i32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 f32 i32 i32 i32 i32 i32 i32 i32 i32 i32)
    i32.const 0
    local.set 2
    block  ;; label = @1
      i32.const 0
      i32.load offset=1069316
      local.tee 3
      i32.const 7
      i32.add
      i32.const 3
      i32.shr_s
      local.tee 4
      i32.const 0
      i32.load offset=1069312
      local.tee 5
      i32.const 7
      i32.add
      i32.const 3
      i32.shr_s
      local.tee 6
      i32.mul
      local.tee 7
      i32.const 1
      i32.lt_s
      br_if 0 (;@1;)
      local.get 7
      i32.const 7
      i32.and
      local.set 8
      block  ;; label = @2
        local.get 7
        i32.const 8
        i32.lt_u
        br_if 0 (;@2;)
        local.get 7
        i32.const 2147483640
        i32.and
        local.set 9
        i32.const 0
        local.set 2
        i32.const 34623824
        local.set 7
        loop  ;; label = @3
          local.get 7
          i64.const 0
          i64.store
          local.get 7
          i32.const 24
          i32.add
          i64.const 0
          i64.store
          local.get 7
          i32.const 16
          i32.add
          i64.const 0
          i64.store
          local.get 7
          i32.const 8
          i32.add
          i64.const 0
          i64.store
          local.get 7
          i32.const 32
          i32.add
          local.set 7
          local.get 9
          local.get 2
          i32.const 8
          i32.add
          local.tee 2
          i32.ne
          br_if 0 (;@3;)
        end
      end
      local.get 8
      i32.eqz
      br_if 0 (;@1;)
      local.get 2
      i32.const 2
      i32.shl
      i32.const 34623824
      i32.add
      local.set 7
      loop  ;; label = @2
        local.get 7
        i32.const 0
        i32.store
        local.get 7
        i32.const 4
        i32.add
        local.set 7
        local.get 8
        i32.const -1
        i32.add
        local.tee 8
        br_if 0 (;@2;)
      end
    end
    block  ;; label = @1
      local.get 3
      i32.const 1
      i32.lt_s
      br_if 0 (;@1;)
      f32.const 0x1p+0 (;=1;)
      i32.const 0
      f32.load offset=1069320
      local.tee 10
      f32.div
      local.set 11
      i32.const 0
      f32.load offset=1069324
      local.tee 12
      f32.const 0x1.75c29p-1 (;=0.73;)
      f32.mul
      local.set 13
      local.get 12
      f32.const 0x1p-2 (;=0.25;)
      f32.mul
      local.set 14
      local.get 12
      f32.const 0x1.570a3ep+0 (;=1.34;)
      f32.mul
      local.set 15
      local.get 12
      f32.const 0x1.eb851ep-2 (;=0.48;)
      f32.mul
      local.set 16
      i32.const 0
      f32.load offset=1069328
      local.tee 17
      f32.const -0x1.02p+7 (;=-129;)
      f32.mul
      f32.const 0x1.e6p+7 (;=243;)
      f32.add
      local.set 18
      local.get 17
      f32.const -0x1.d8p+5 (;=-59;)
      f32.mul
      f32.const 0x1.bap+7 (;=221;)
      f32.add
      local.set 19
      local.get 17
      f32.const 0x1.4p+6 (;=80;)
      f32.mul
      f32.const 0x1.5ep+7 (;=175;)
      f32.add
      local.set 20
      local.get 3
      f32.convert_i32_s
      f32.const 0x1p-1 (;=0.5;)
      f32.mul
      f32.const -0x1p-1 (;=-0.5;)
      f32.add
      local.set 21
      local.get 5
      f32.convert_i32_s
      f32.const -0x1p-1 (;=-0.5;)
      f32.mul
      f32.const 0x1p-1 (;=0.5;)
      f32.add
      local.set 22
      i32.const 0
      f32.load offset=1069344
      local.set 23
      i32.const 0
      f32.load offset=1069340
      local.set 24
      i32.const 0
      f32.load offset=1069336
      local.set 25
      local.get 5
      i32.const 1
      i32.lt_s
      local.set 26
      i32.const 0
      local.set 27
      loop  ;; label = @2
        block  ;; label = @3
          local.get 26
          br_if 0 (;@3;)
          local.get 27
          local.get 5
          i32.mul
          local.set 28
          local.get 27
          i32.const 3
          i32.shr_u
          local.get 6
          i32.mul
          local.set 29
          local.get 21
          local.get 27
          f32.convert_i32_s
          local.tee 30
          f32.sub
          local.get 11
          f32.mul
          local.tee 31
          local.get 31
          f32.mul
          local.set 32
          i32.const 0
          local.set 33
          loop  ;; label = @4
            block  ;; label = @5
              local.get 33
              local.get 28
              i32.add
              i32.const 2
              i32.shl
              local.tee 8
              i32.const 17846576
              i32.add
              local.tee 34
              i32.load
              local.tee 7
              i32.const 16777215
              i32.gt_u
              br_if 0 (;@5;)
              f32.const 0x1.8p+1 (;=3;)
              f32.const 0x1p+0 (;=1;)
              local.get 16
              local.get 0
              f32.load offset=16
              local.get 31
              f32.mul
              local.get 0
              f32.load
              local.get 22
              local.get 33
              f32.convert_i32_s
              local.tee 35
              f32.add
              local.get 11
              f32.mul
              local.tee 12
              f32.mul
              f32.add
              local.get 0
              f32.load offset=32
              f32.sub
              f32.const 0x1p+0 (;=1;)
              local.get 8
              i32.const 1069360
              i32.add
              f32.load
              f32.div
              local.tee 36
              f32.mul
              local.get 0
              f32.load offset=48
              f32.add
              local.tee 37
              f32.const 0x1.333334p-1 (;=0.6;)
              f32.mul
              f32.add
              local.tee 38
              local.get 38
              f32.trunc
              f32.sub
              local.tee 39
              local.get 39
              f32.const 0x1p+0 (;=1;)
              f32.gt
              select
              f32.const 0x0p+0 (;=0;)
              f32.max
              local.tee 39
              local.get 39
              f32.add
              f32.sub
              local.set 40
              local.get 39
              local.get 39
              f32.mul
              local.set 39
              block  ;; label = @6
                block  ;; label = @7
                  local.get 38
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 38
                  i32.trunc_f32_s
                  local.set 7
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 7
              end
              local.get 39
              local.get 40
              f32.mul
              local.set 38
              local.get 7
              i32.const 747796405
              i32.mul
              local.set 7
              block  ;; label = @6
                block  ;; label = @7
                  local.get 0
                  f32.load offset=24
                  local.get 31
                  f32.mul
                  local.get 0
                  f32.load offset=8
                  local.get 12
                  f32.mul
                  f32.add
                  local.get 0
                  f32.load offset=40
                  f32.sub
                  local.get 36
                  f32.mul
                  local.get 0
                  f32.load offset=56
                  f32.add
                  local.tee 41
                  f32.const 0x1.333334p+1 (;=2.4;)
                  f32.mul
                  local.get 15
                  f32.add
                  local.tee 39
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 39
                  i32.trunc_f32_s
                  local.set 8
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 8
              end
              local.get 8
              i32.const -1403630843
              i32.mul
              local.tee 8
              local.get 7
              i32.const 747796405
              i32.add
              local.tee 2
              i32.add
              local.tee 9
              i32.const 16
              i32.shr_u
              local.get 9
              i32.xor
              i32.const -2048144777
              i32.mul
              i32.const 16
              i32.shr_u
              f32.convert_i32_u
              f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
              f32.mul
              local.get 8
              local.get 7
              i32.add
              local.tee 9
              i32.const 16
              i32.shr_u
              local.get 9
              i32.xor
              i32.const -2048144777
              i32.mul
              i32.const 16
              i32.shr_u
              f32.convert_i32_u
              f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
              f32.mul
              local.tee 40
              f32.sub
              local.get 38
              f32.mul
              local.get 40
              f32.add
              local.tee 40
              f32.const -0x1p-1 (;=-0.5;)
              f32.add
              f32.const 0x1p+0 (;=1;)
              local.get 39
              local.get 39
              f32.trunc
              f32.sub
              local.tee 39
              local.get 39
              f32.const 0x1p+0 (;=1;)
              f32.gt
              select
              f32.const 0x0p+0 (;=0;)
              f32.max
              local.tee 39
              local.get 39
              f32.mul
              f32.const 0x1.8p+1 (;=3;)
              local.get 39
              local.get 39
              f32.add
              f32.sub
              f32.mul
              local.get 8
              i32.const -1403630843
              i32.add
              local.tee 8
              local.get 2
              i32.add
              local.tee 2
              i32.const 16
              i32.shr_u
              local.get 2
              i32.xor
              i32.const -2048144777
              i32.mul
              i32.const 16
              i32.shr_u
              f32.convert_i32_u
              f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
              f32.mul
              local.get 8
              local.get 7
              i32.add
              local.tee 7
              i32.const 16
              i32.shr_u
              local.get 7
              i32.xor
              i32.const -2048144777
              i32.mul
              i32.const 16
              i32.shr_u
              f32.convert_i32_u
              f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
              f32.mul
              local.tee 39
              f32.sub
              local.get 38
              f32.mul
              local.get 39
              f32.add
              local.get 40
              f32.sub
              f32.mul
              f32.add
              local.set 42
              f32.const 0x1p+0 (;=1;)
              local.get 36
              f32.const -0x1.f212d8p-9 (;=-0.0038;)
              f32.mul
              f32.const 0x1p+0 (;=1;)
              f32.add
              local.tee 39
              local.get 39
              f32.const 0x1p+0 (;=1;)
              f32.gt
              select
              f32.const 0x0p+0 (;=0;)
              f32.max
              local.set 40
              f32.const 0x1.8p+1 (;=3;)
              f32.const 0x1p+0 (;=1;)
              local.get 14
              local.get 37
              f32.const 0x1.47ae14p-2 (;=0.32;)
              f32.mul
              f32.add
              local.tee 38
              local.get 38
              f32.trunc
              f32.sub
              local.tee 39
              local.get 39
              f32.const 0x1p+0 (;=1;)
              f32.gt
              select
              f32.const 0x0p+0 (;=0;)
              f32.max
              local.tee 39
              local.get 39
              f32.add
              f32.sub
              local.set 43
              local.get 39
              local.get 39
              f32.mul
              local.set 39
              block  ;; label = @6
                block  ;; label = @7
                  local.get 38
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 38
                  i32.trunc_f32_s
                  local.set 7
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 7
              end
              local.get 42
              local.get 40
              f32.mul
              local.set 44
              local.get 39
              local.get 43
              f32.mul
              local.set 38
              local.get 7
              i32.const 747796405
              i32.mul
              local.set 7
              block  ;; label = @6
                block  ;; label = @7
                  local.get 41
                  f32.const 0x1.c7ae14p+0 (;=1.78;)
                  f32.mul
                  local.get 13
                  f32.add
                  local.tee 39
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 39
                  i32.trunc_f32_s
                  local.set 8
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 8
              end
              local.get 44
              f32.const 0x1.89374cp-6 (;=0.024;)
              f32.mul
              local.set 43
              local.get 8
              i32.const -1403630843
              i32.mul
              local.tee 8
              local.get 7
              i32.const 747796405
              i32.add
              local.tee 2
              i32.add
              local.tee 9
              i32.const 16
              i32.shr_u
              local.get 9
              i32.xor
              i32.const -2048144777
              i32.mul
              i32.const 16
              i32.shr_u
              f32.convert_i32_u
              f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
              f32.mul
              local.get 8
              local.get 7
              i32.add
              local.tee 9
              i32.const 16
              i32.shr_u
              local.get 9
              i32.xor
              i32.const -2048144777
              i32.mul
              i32.const 16
              i32.shr_u
              f32.convert_i32_u
              f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
              f32.mul
              local.tee 42
              f32.sub
              local.get 38
              f32.mul
              local.get 42
              f32.add
              local.tee 42
              f32.const -0x1p-1 (;=-0.5;)
              f32.add
              f32.const 0x1p+0 (;=1;)
              local.get 39
              local.get 39
              f32.trunc
              f32.sub
              local.tee 39
              local.get 39
              f32.const 0x1p+0 (;=1;)
              f32.gt
              select
              f32.const 0x0p+0 (;=0;)
              f32.max
              local.tee 39
              local.get 39
              f32.mul
              f32.const 0x1.8p+1 (;=3;)
              local.get 39
              local.get 39
              f32.add
              f32.sub
              f32.mul
              local.get 8
              i32.const -1403630843
              i32.add
              local.tee 8
              local.get 2
              i32.add
              local.tee 2
              i32.const 16
              i32.shr_u
              local.get 2
              i32.xor
              i32.const -2048144777
              i32.mul
              i32.const 16
              i32.shr_u
              f32.convert_i32_u
              f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
              f32.mul
              local.get 8
              local.get 7
              i32.add
              local.tee 7
              i32.const 16
              i32.shr_u
              local.get 7
              i32.xor
              i32.const -2048144777
              i32.mul
              i32.const 16
              i32.shr_u
              f32.convert_i32_u
              f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
              f32.mul
              local.tee 39
              f32.sub
              local.get 38
              f32.mul
              local.get 39
              f32.add
              local.get 42
              f32.sub
              f32.mul
              f32.add
              local.get 40
              f32.mul
              local.tee 45
              f32.const 0x1.0624dep-7 (;=0.008;)
              f32.mul
              local.set 46
              f32.const 0x1p+0 (;=1;)
              f32.const 0x1p+0 (;=1;)
              local.get 12
              local.get 0
              f32.load offset=4
              local.tee 38
              f32.mul
              local.get 0
              f32.load offset=36
              local.tee 39
              f32.sub
              local.get 0
              f32.load offset=20
              local.tee 40
              local.get 31
              f32.mul
              f32.add
              local.tee 42
              f32.neg
              local.get 12
              local.get 12
              f32.mul
              f32.const 0x1p+0 (;=1;)
              f32.add
              local.get 32
              f32.add
              f32.sqrt
              f32.div
              local.tee 47
              local.get 47
              f32.const 0x1p+0 (;=1;)
              f32.gt
              select
              f32.const 0x0p+0 (;=0;)
              f32.max
              f32.sub
              local.tee 47
              local.get 47
              f32.mul
              f32.const 0x1.6b851ep-1 (;=0.71;)
              f32.mul
              f32.const 0x1.47ae14p-3 (;=0.16;)
              f32.add
              local.set 48
              f32.const 0x1p+0 (;=1;)
              local.get 42
              f32.const -0x1p+1 (;=-2;)
              f32.mul
              local.tee 47
              local.get 39
              f32.mul
              f32.sub
              local.set 42
              local.get 39
              local.get 31
              f32.mul
              local.get 40
              f32.add
              local.set 49
              local.get 39
              local.get 12
              f32.mul
              local.get 38
              f32.add
              local.set 50
              f32.const 0x1.4p+0 (;=1.25;)
              local.set 12
              i32.const 13
              local.set 9
              block  ;; label = @6
                block  ;; label = @7
                  loop  ;; label = @8
                    local.get 12
                    local.get 42
                    f32.mul
                    local.get 36
                    f32.add
                    local.tee 39
                    f32.const 0x1p+0 (;=1;)
                    f32.lt
                    br_if 1 (;@7;)
                    block  ;; label = @9
                      block  ;; label = @10
                        local.get 12
                        local.get 47
                        f32.mul
                        local.get 39
                        f32.div
                        local.tee 38
                        local.get 50
                        f32.mul
                        local.get 46
                        f32.add
                        local.get 10
                        f32.mul
                        local.get 35
                        f32.add
                        local.tee 40
                        f32.abs
                        f32.const 0x1p+31 (;=2.14748e+09;)
                        f32.lt
                        i32.eqz
                        br_if 0 (;@10;)
                        local.get 40
                        i32.trunc_f32_s
                        local.set 7
                        br 1 (;@9;)
                      end
                      i32.const -2147483648
                      local.set 7
                    end
                    local.get 7
                    i32.const 0
                    i32.lt_s
                    local.set 2
                    block  ;; label = @9
                      block  ;; label = @10
                        local.get 30
                        local.get 38
                        local.get 49
                        f32.mul
                        local.get 43
                        f32.add
                        local.get 10
                        f32.mul
                        f32.sub
                        local.tee 38
                        f32.abs
                        f32.const 0x1p+31 (;=2.14748e+09;)
                        f32.lt
                        i32.eqz
                        br_if 0 (;@10;)
                        local.get 38
                        i32.trunc_f32_s
                        local.set 8
                        br 1 (;@9;)
                      end
                      i32.const -2147483648
                      local.set 8
                    end
                    local.get 2
                    br_if 1 (;@7;)
                    local.get 5
                    local.get 7
                    i32.le_s
                    br_if 1 (;@7;)
                    local.get 8
                    i32.const 0
                    i32.lt_s
                    br_if 1 (;@7;)
                    local.get 3
                    local.get 8
                    i32.le_s
                    br_if 1 (;@7;)
                    block  ;; label = @9
                      local.get 5
                      local.get 8
                      i32.mul
                      local.get 7
                      i32.add
                      i32.const 2
                      i32.shl
                      local.tee 7
                      i32.const 17846576
                      i32.add
                      i32.load
                      local.tee 8
                      i32.const 16777216
                      i32.lt_u
                      br_if 0 (;@9;)
                      local.get 7
                      i32.const 1069360
                      i32.add
                      f32.load
                      local.tee 38
                      f32.const 0x1p+0 (;=1;)
                      local.get 39
                      f32.div
                      f32.le
                      br_if 0 (;@9;)
                      local.get 38
                      f32.const 0x1p+0 (;=1;)
                      local.get 12
                      f32.const -0x1.e147aep-2 (;=-0.47;)
                      f32.mul
                      f32.const -0x1.47ae14p-1 (;=-0.64;)
                      f32.add
                      local.get 39
                      f32.add
                      f32.div
                      f32.ge
                      br_if 0 (;@9;)
                      local.get 48
                      f32.const 0x1.051eb8p-1 (;=0.51;)
                      f32.mul
                      f32.const 0x1.ae147ap-2 (;=0.42;)
                      f32.add
                      local.set 48
                      local.get 8
                      i32.const 255
                      i32.and
                      f32.convert_i32_u
                      local.set 42
                      local.get 8
                      i32.const 16
                      i32.shr_u
                      i32.const 255
                      i32.and
                      f32.convert_i32_u
                      local.set 35
                      local.get 8
                      i32.const 8
                      i32.shr_u
                      i32.const 255
                      i32.and
                      f32.convert_i32_u
                      local.set 43
                      br 3 (;@6;)
                    end
                    local.get 12
                    f32.const 0x1.6e147ap+0 (;=1.43;)
                    f32.mul
                    f32.const 0x1.851eb8p-2 (;=0.38;)
                    f32.add
                    local.set 12
                    local.get 9
                    i32.const -1
                    i32.add
                    local.tee 9
                    br_if 0 (;@8;)
                  end
                end
                local.get 18
                local.set 35
                local.get 19
                local.set 43
                local.get 20
                local.set 42
              end
              f32.const 0x1.8p+1 (;=3;)
              f32.const 0x1p+0 (;=1;)
              local.get 37
              f32.const 0x1.3b645ap-4 (;=0.077;)
              f32.mul
              f32.const 0x1.2p+3 (;=9;)
              f32.add
              local.tee 39
              local.get 39
              f32.trunc
              f32.sub
              local.tee 12
              local.get 12
              f32.const 0x1p+0 (;=1;)
              f32.gt
              select
              f32.const 0x0p+0 (;=0;)
              f32.max
              local.tee 12
              local.get 12
              f32.add
              f32.sub
              local.set 38
              local.get 12
              local.get 12
              f32.mul
              local.set 12
              block  ;; label = @6
                block  ;; label = @7
                  local.get 39
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 39
                  i32.trunc_f32_s
                  local.set 7
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 7
              end
              local.get 12
              local.get 38
              f32.mul
              local.set 38
              local.get 7
              i32.const 747796405
              i32.mul
              local.set 7
              block  ;; label = @6
                block  ;; label = @7
                  local.get 41
                  f32.const 0x1.851eb8p-4 (;=0.095;)
                  f32.mul
                  f32.const 0x1.4p+3 (;=10;)
                  f32.add
                  local.tee 39
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 39
                  i32.trunc_f32_s
                  local.set 8
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 8
              end
              block  ;; label = @6
                block  ;; label = @7
                  local.get 24
                  f32.const 0x1p+0 (;=1;)
                  local.get 45
                  f32.const 0x1.8f5c28p-2 (;=0.39;)
                  f32.mul
                  local.get 44
                  f32.add
                  local.tee 40
                  f32.const 0x1.933334p+2 (;=6.3;)
                  f32.mul
                  f32.const -0x1.1566dp+1 (;=-2.1672;)
                  f32.add
                  local.tee 12
                  local.get 12
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 12
                  local.get 12
                  f32.mul
                  f32.const 0x1.9p+6 (;=100;)
                  f32.mul
                  f32.const 0x1.8p+1 (;=3;)
                  local.get 12
                  local.get 12
                  f32.add
                  f32.sub
                  f32.mul
                  local.get 40
                  f32.const 0x1.8p+4 (;=24;)
                  f32.mul
                  f32.add
                  local.tee 40
                  f32.const 0x1p+0 (;=1;)
                  local.get 39
                  local.get 39
                  f32.trunc
                  f32.sub
                  local.tee 12
                  local.get 12
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 12
                  local.get 12
                  f32.mul
                  f32.const 0x1.8p+1 (;=3;)
                  local.get 12
                  local.get 12
                  f32.add
                  f32.sub
                  f32.mul
                  local.get 8
                  i32.const -1403630843
                  i32.mul
                  local.tee 8
                  i32.const -1403630843
                  i32.add
                  local.tee 2
                  local.get 7
                  i32.const 747796405
                  i32.add
                  local.tee 9
                  i32.add
                  local.tee 51
                  i32.const 16
                  i32.shr_u
                  local.get 51
                  i32.xor
                  i32.const -2048144777
                  i32.mul
                  i32.const 16
                  i32.shr_u
                  f32.convert_i32_u
                  f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
                  f32.mul
                  local.get 2
                  local.get 7
                  i32.add
                  local.tee 2
                  i32.const 16
                  i32.shr_u
                  local.get 2
                  i32.xor
                  i32.const -2048144777
                  i32.mul
                  i32.const 16
                  i32.shr_u
                  f32.convert_i32_u
                  f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
                  f32.mul
                  local.tee 12
                  f32.sub
                  local.get 38
                  f32.mul
                  local.get 12
                  f32.add
                  local.get 8
                  local.get 9
                  i32.add
                  local.tee 2
                  i32.const 16
                  i32.shr_u
                  local.get 2
                  i32.xor
                  i32.const -2048144777
                  i32.mul
                  i32.const 16
                  i32.shr_u
                  f32.convert_i32_u
                  f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
                  f32.mul
                  local.get 8
                  local.get 7
                  i32.add
                  local.tee 7
                  i32.const 16
                  i32.shr_u
                  local.get 7
                  i32.xor
                  i32.const -2048144777
                  i32.mul
                  i32.const 16
                  i32.shr_u
                  f32.convert_i32_u
                  f32.const 0x1.0000e8p-16 (;=1.5259e-05;)
                  f32.mul
                  local.tee 12
                  f32.sub
                  local.get 38
                  f32.mul
                  local.get 12
                  f32.add
                  local.tee 12
                  f32.sub
                  f32.mul
                  local.get 12
                  f32.add
                  local.tee 12
                  f32.const 0x1.5p+4 (;=21;)
                  f32.mul
                  f32.const 0x1.5p+6 (;=84;)
                  f32.add
                  local.get 12
                  f32.const 0x1.dp+5 (;=58;)
                  f32.mul
                  f32.const 0x1.a8p+6 (;=106;)
                  f32.add
                  local.tee 39
                  f32.sub
                  local.get 17
                  f32.mul
                  local.get 39
                  f32.add
                  local.tee 39
                  f32.add
                  local.get 48
                  local.get 43
                  local.get 39
                  f32.sub
                  f32.mul
                  f32.add
                  local.tee 38
                  f32.sub
                  f32.const 0x1p+0 (;=1;)
                  local.get 36
                  f32.const 0x1.9652bep-9 (;=0.0031;)
                  f32.mul
                  local.tee 39
                  local.get 39
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 39
                  f32.mul
                  local.get 38
                  f32.add
                  local.tee 38
                  f32.const 0x1.fep+7 (;=255;)
                  local.get 38
                  f32.const 0x1.fep+7 (;=255;)
                  f32.lt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 38
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 38
                  i32.trunc_f32_s
                  local.set 7
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 7
              end
              local.get 7
              i32.const 8
              i32.shl
              local.set 7
              block  ;; label = @6
                block  ;; label = @7
                  local.get 25
                  local.get 40
                  local.get 12
                  f32.const 0x1.38p+5 (;=39;)
                  f32.mul
                  f32.const 0x1.a8p+5 (;=53;)
                  f32.add
                  local.get 12
                  f32.const 0x1.fp+4 (;=31;)
                  f32.mul
                  f32.const 0x1.2p+3 (;=9;)
                  f32.add
                  local.tee 38
                  f32.sub
                  local.get 17
                  f32.mul
                  local.get 38
                  f32.add
                  local.tee 38
                  f32.add
                  local.get 42
                  local.get 38
                  f32.sub
                  local.get 48
                  f32.mul
                  f32.add
                  local.tee 38
                  f32.sub
                  local.get 39
                  f32.mul
                  local.get 38
                  f32.add
                  local.tee 38
                  f32.const 0x1.fep+7 (;=255;)
                  local.get 38
                  f32.const 0x1.fep+7 (;=255;)
                  f32.lt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 38
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 38
                  i32.trunc_f32_s
                  local.set 8
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 8
              end
              local.get 7
              local.get 8
              i32.or
              local.set 7
              block  ;; label = @6
                block  ;; label = @7
                  local.get 23
                  local.get 40
                  local.get 12
                  f32.const 0x1.3p+4 (;=19;)
                  f32.mul
                  f32.const 0x1.fp+6 (;=124;)
                  f32.add
                  local.get 12
                  f32.const 0x1.88p+5 (;=49;)
                  f32.mul
                  f32.const 0x1.fcp+6 (;=127;)
                  f32.add
                  local.tee 12
                  f32.sub
                  local.get 17
                  f32.mul
                  local.get 12
                  f32.add
                  local.tee 12
                  f32.add
                  local.get 48
                  local.get 35
                  local.get 12
                  f32.sub
                  f32.mul
                  f32.add
                  local.tee 12
                  f32.sub
                  local.get 39
                  f32.mul
                  local.get 12
                  f32.add
                  local.tee 12
                  f32.const 0x1.fep+7 (;=255;)
                  local.get 12
                  f32.const 0x1.fep+7 (;=255;)
                  f32.lt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.tee 12
                  f32.abs
                  f32.const 0x1p+31 (;=2.14748e+09;)
                  f32.lt
                  i32.eqz
                  br_if 0 (;@7;)
                  local.get 12
                  i32.trunc_f32_s
                  local.set 8
                  br 1 (;@6;)
                end
                i32.const -2147483648
                local.set 8
              end
              local.get 34
              local.get 7
              local.get 8
              i32.const 16
              i32.shl
              i32.or
              i32.const -16777216
              i32.or
              local.tee 7
              i32.store
            end
            block  ;; label = @5
              local.get 33
              local.get 27
              i32.or
              i32.const 1
              i32.and
              br_if 0 (;@5;)
              local.get 33
              i32.const 3
              i32.shr_u
              local.get 29
              i32.add
              i32.const 2
              i32.shl
              i32.const 34623824
              i32.add
              local.tee 8
              local.get 8
              f32.load
              f32.const 0x1p+0 (;=1;)
              local.get 7
              i32.const 8
              i32.shr_u
              i32.const 255
              i32.and
              f32.convert_i32_u
              f32.const 0x1.3a92a2p-7 (;=0.0096;)
              f32.mul
              local.get 7
              i32.const 255
              i32.and
              f32.convert_i32_u
              f32.const 0x1.205bcp-7 (;=0.0088;)
              f32.mul
              f32.add
              local.get 7
              i32.const 16
              i32.shr_u
              i32.const 255
              i32.and
              f32.convert_i32_u
              f32.const 0x1.a36e2ep-10 (;=0.0016;)
              f32.mul
              f32.add
              f32.const -0x1.028f5cp+2 (;=-4.04;)
              f32.add
              local.tee 12
              local.get 12
              f32.const 0x1p+0 (;=1;)
              f32.gt
              select
              f32.const 0x0p+0 (;=0;)
              f32.max
              f32.const 0x1p-4 (;=0.0625;)
              f32.mul
              f32.add
              f32.store
            end
            local.get 33
            i32.const 1
            i32.add
            local.tee 33
            local.get 5
            i32.ne
            br_if 0 (;@4;)
          end
        end
        local.get 27
        i32.const 1
        i32.add
        local.tee 27
        local.get 3
        i32.ne
        br_if 0 (;@2;)
      end
    end
    local.get 6
    i32.const -1
    i32.add
    local.set 52
    local.get 4
    i32.const -1
    i32.add
    local.set 26
    i32.const 0
    local.get 6
    i32.const 2
    i32.shl
    local.tee 51
    i32.sub
    local.set 53
    i32.const 1
    local.set 54
    loop  ;; label = @1
      block  ;; label = @2
        local.get 4
        i32.const 1
        i32.lt_s
        br_if 0 (;@2;)
        i32.const 0
        local.set 34
        i32.const 0
        local.set 27
        i32.const 0
        local.set 28
        loop  ;; label = @3
          block  ;; label = @4
            local.get 6
            i32.const 1
            i32.lt_s
            local.tee 29
            br_if 0 (;@4;)
            i32.const 0
            local.set 7
            local.get 27
            local.set 8
            local.get 52
            local.set 2
            loop  ;; label = @5
              local.get 7
              i32.const 2
              local.get 7
              i32.const 2
              i32.lt_s
              select
              local.set 0
              local.get 7
              i32.const 0
              i32.ne
              local.set 33
              local.get 8
              i32.const 34885968
              i32.add
              local.get 34
              local.get 7
              i32.add
              local.tee 9
              local.get 7
              i32.const 1
              i32.add
              local.tee 7
              local.get 6
              i32.lt_s
              i32.add
              i32.const 2
              i32.shl
              i32.const 34623824
              i32.add
              f32.load
              local.get 9
              local.get 33
              i32.sub
              i32.const 2
              i32.shl
              i32.const 34623824
              i32.add
              f32.load
              f32.add
              f32.const 0x1.d70a3ep-3 (;=0.23;)
              f32.mul
              local.get 8
              i32.const 34623824
              i32.add
              local.tee 33
              f32.load
              f32.const 0x1.99999ap-2 (;=0.4;)
              f32.mul
              f32.add
              local.get 9
              local.get 2
              i32.const 2
              local.get 2
              i32.const 2
              i32.lt_s
              select
              i32.add
              i32.const 2
              i32.shl
              i32.const 34623824
              i32.add
              f32.load
              local.get 33
              local.get 0
              i32.const 2
              i32.shl
              i32.sub
              f32.load
              f32.add
              f32.const 0x1.1eb852p-4 (;=0.07;)
              f32.mul
              f32.add
              f32.store
              local.get 8
              i32.const 4
              i32.add
              local.set 8
              local.get 2
              i32.const -1
              i32.add
              local.set 2
              local.get 6
              local.get 7
              i32.ne
              br_if 0 (;@5;)
            end
          end
          local.get 34
          local.get 6
          i32.add
          local.set 34
          local.get 27
          local.get 51
          i32.add
          local.set 27
          local.get 28
          i32.const 1
          i32.add
          local.tee 28
          local.get 4
          i32.ne
          br_if 0 (;@3;)
        end
        i32.const 0
        local.set 28
        local.get 26
        local.set 27
        i32.const 0
        local.set 34
        loop  ;; label = @3
          block  ;; label = @4
            local.get 29
            br_if 0 (;@4;)
            local.get 53
            local.get 34
            i32.const 2
            local.get 34
            i32.const 2
            i32.lt_s
            select
            i32.mul
            i32.const 34885968
            i32.add
            local.set 2
            local.get 51
            local.get 27
            i32.const 2
            local.get 27
            i32.const 2
            i32.lt_s
            select
            i32.mul
            i32.const 34885968
            i32.add
            local.set 9
            i32.const 34885968
            local.get 6
            i32.const 0
            local.get 34
            select
            i32.const 2
            i32.shl
            i32.sub
            local.set 0
            local.get 6
            i32.const 0
            local.get 34
            local.get 26
            i32.lt_s
            select
            i32.const 2
            i32.shl
            i32.const 34885968
            i32.add
            local.set 33
            local.get 28
            local.set 7
            local.get 6
            local.set 8
            loop  ;; label = @5
              local.get 7
              i32.const 34623824
              i32.add
              local.get 33
              local.get 7
              i32.add
              f32.load
              local.get 0
              local.get 7
              i32.add
              f32.load
              f32.add
              f32.const 0x1.d70a3ep-3 (;=0.23;)
              f32.mul
              local.get 7
              i32.const 34885968
              i32.add
              f32.load
              f32.const 0x1.99999ap-2 (;=0.4;)
              f32.mul
              f32.add
              local.get 9
              local.get 7
              i32.add
              f32.load
              local.get 2
              local.get 7
              i32.add
              f32.load
              f32.add
              f32.const 0x1.1eb852p-4 (;=0.07;)
              f32.mul
              f32.add
              f32.store
              local.get 7
              i32.const 4
              i32.add
              local.set 7
              local.get 8
              i32.const -1
              i32.add
              local.tee 8
              br_if 0 (;@5;)
            end
          end
          local.get 27
          i32.const -1
          i32.add
          local.set 27
          local.get 28
          local.get 51
          i32.add
          local.set 28
          local.get 34
          i32.const 1
          i32.add
          local.tee 34
          local.get 4
          i32.ne
          br_if 0 (;@3;)
        end
      end
      local.get 54
      i32.const 1
      i32.and
      local.set 7
      i32.const 0
      local.set 54
      local.get 7
      br_if 0 (;@1;)
    end
    block  ;; label = @1
      local.get 3
      i32.const 1
      i32.lt_s
      br_if 0 (;@1;)
      local.get 5
      i32.const 2
      i32.shl
      local.set 55
      local.get 3
      i32.const -8
      i32.add
      local.set 56
      local.get 5
      i32.const -8
      i32.add
      local.set 51
      local.get 6
      i32.const -1
      i32.add
      local.set 27
      i32.const 1069360
      local.get 5
      i32.const 3
      i32.shl
      local.tee 7
      i32.sub
      local.set 52
      local.get 7
      i32.const 1069360
      i32.add
      local.set 53
      local.get 5
      i32.const 20
      i32.mul
      i32.const 1069360
      i32.add
      local.set 54
      local.get 5
      i32.const -20
      i32.mul
      i32.const 1069360
      i32.add
      local.set 57
      f32.const 0x1p+0 (;=1;)
      local.get 5
      f32.convert_i32_s
      f32.div
      local.set 46
      f32.const 0x1p+0 (;=1;)
      local.get 3
      f32.convert_i32_s
      f32.div
      local.set 30
      i32.const 0
      local.set 58
      i32.const 0
      f32.load offset=1069328
      f32.const 0x1.2p+4 (;=18;)
      f32.mul
      f32.const 0x1.8p+3 (;=12;)
      f32.add
      local.set 47
      local.get 5
      i32.const 1
      i32.lt_s
      local.set 59
      i32.const 0
      local.set 28
      loop  ;; label = @2
        block  ;; label = @3
          local.get 59
          br_if 0 (;@3;)
          i32.const 0
          local.set 7
          local.get 6
          i32.const 0
          local.get 28
          i32.const 3
          i32.shr_u
          local.tee 8
          local.get 26
          i32.lt_s
          select
          local.set 9
          local.get 8
          local.get 6
          i32.mul
          local.set 34
          local.get 28
          i32.const 7
          i32.and
          f32.convert_i32_s
          f32.const 0x1p-3 (;=0.125;)
          f32.mul
          local.set 35
          local.get 28
          f32.convert_i32_s
          local.get 30
          f32.mul
          f32.const -0x1p-1 (;=-0.5;)
          f32.add
          local.tee 12
          local.get 12
          f32.mul
          local.set 43
          local.get 28
          local.get 56
          i32.ge_s
          local.set 4
          local.get 58
          local.set 8
          loop  ;; label = @4
            local.get 35
            local.get 7
            i32.const 3
            i32.shr_u
            local.tee 0
            local.get 34
            i32.add
            local.tee 2
            local.get 9
            i32.add
            i32.const 2
            i32.shl
            i32.const 34623824
            i32.add
            f32.load
            local.tee 12
            local.get 2
            local.get 0
            local.get 27
            i32.lt_s
            i32.add
            local.tee 0
            i32.const 2
            i32.shl
            i32.const 34623824
            i32.add
            f32.load
            local.get 2
            i32.const 2
            i32.shl
            i32.const 34623824
            i32.add
            f32.load
            local.tee 39
            f32.sub
            local.get 7
            i32.const 7
            i32.and
            f32.convert_i32_s
            f32.const 0x1p-3 (;=0.125;)
            f32.mul
            local.tee 10
            f32.mul
            local.get 39
            f32.add
            local.tee 39
            f32.sub
            local.get 0
            local.get 9
            i32.add
            i32.const 2
            i32.shl
            i32.const 34623824
            i32.add
            f32.load
            local.get 12
            f32.sub
            local.get 10
            f32.mul
            f32.add
            f32.mul
            local.get 39
            f32.add
            local.set 36
            local.get 8
            i32.const 17846576
            i32.add
            local.tee 0
            i32.load
            local.set 2
            f32.const 0x0p+0 (;=0;)
            local.set 12
            block  ;; label = @5
              local.get 7
              i32.const 8
              i32.lt_u
              br_if 0 (;@5;)
              local.get 8
              i32.const 1069360
              i32.add
              f32.load
              local.tee 39
              f32.const 0x1.47ae14p-9 (;=0.0025;)
              f32.le
              br_if 0 (;@5;)
              local.get 28
              i32.const 8
              i32.lt_u
              br_if 0 (;@5;)
              local.get 7
              local.get 51
              i32.ge_s
              br_if 0 (;@5;)
              local.get 4
              br_if 0 (;@5;)
              f32.const 0x0p+0 (;=0;)
              local.set 10
              f32.const 0x0p+0 (;=0;)
              local.set 38
              block  ;; label = @6
                local.get 8
                i32.const 1069352
                i32.add
                f32.load
                local.get 39
                f32.sub
                local.get 39
                local.get 39
                f32.mul
                f32.const 0x1.4f8b58p-18 (;=5e-06;)
                f32.add
                local.tee 12
                f32.div
                local.tee 40
                f32.const 0x1.eb851ep-4 (;=0.12;)
                f32.le
                br_if 0 (;@6;)
                f32.const 0x1p+0 (;=1;)
                local.get 40
                f32.const 0x1.4p+0 (;=1.25;)
                f32.mul
                local.tee 38
                local.get 38
                f32.const 0x1p+0 (;=1;)
                f32.gt
                select
                f32.const 0x0p+0 (;=0;)
                f32.max
                local.get 40
                f32.const 0x1.51eb86p-3 (;=0.165;)
                f32.mul
                f32.const 0x1p+0 (;=1;)
                f32.add
                f32.div
                local.set 38
              end
              block  ;; label = @6
                local.get 8
                i32.const 1069368
                i32.add
                f32.load
                local.get 39
                f32.sub
                local.get 12
                f32.div
                local.tee 40
                f32.const 0x1.eb851ep-4 (;=0.12;)
                f32.le
                br_if 0 (;@6;)
                f32.const 0x1p+0 (;=1;)
                local.get 40
                f32.const 0x1.4p+0 (;=1.25;)
                f32.mul
                local.tee 10
                local.get 10
                f32.const 0x1p+0 (;=1;)
                f32.gt
                select
                f32.const 0x0p+0 (;=0;)
                f32.max
                local.get 40
                f32.const 0x1.51eb86p-3 (;=0.165;)
                f32.mul
                f32.const 0x1p+0 (;=1;)
                f32.add
                f32.div
                local.set 10
              end
              local.get 10
              local.get 38
              f32.add
              local.set 40
              f32.const 0x0p+0 (;=0;)
              local.set 10
              f32.const 0x0p+0 (;=0;)
              local.set 38
              block  ;; label = @6
                local.get 52
                local.get 8
                i32.add
                f32.load
                local.get 39
                f32.sub
                local.get 12
                f32.div
                local.tee 42
                f32.const 0x1.eb851ep-4 (;=0.12;)
                f32.le
                br_if 0 (;@6;)
                f32.const 0x1p+0 (;=1;)
                local.get 42
                f32.const 0x1.4p+0 (;=1.25;)
                f32.mul
                local.tee 38
                local.get 38
                f32.const 0x1p+0 (;=1;)
                f32.gt
                select
                f32.const 0x0p+0 (;=0;)
                f32.max
                local.get 42
                f32.const 0x1.51eb86p-3 (;=0.165;)
                f32.mul
                f32.const 0x1p+0 (;=1;)
                f32.add
                f32.div
                local.set 38
              end
              local.get 40
              local.get 38
              f32.add
              local.set 38
              block  ;; label = @6
                local.get 53
                local.get 8
                i32.add
                f32.load
                local.get 39
                f32.sub
                local.get 12
                f32.div
                local.tee 40
                f32.const 0x1.eb851ep-4 (;=0.12;)
                f32.le
                br_if 0 (;@6;)
                f32.const 0x1p+0 (;=1;)
                local.get 40
                f32.const 0x1.4p+0 (;=1.25;)
                f32.mul
                local.tee 10
                local.get 10
                f32.const 0x1p+0 (;=1;)
                f32.gt
                select
                f32.const 0x0p+0 (;=0;)
                f32.max
                local.get 40
                f32.const 0x1.51eb86p-3 (;=0.165;)
                f32.mul
                f32.const 0x1p+0 (;=1;)
                f32.add
                f32.div
                local.set 10
              end
              local.get 38
              local.get 10
              f32.add
              local.set 10
              block  ;; label = @6
                block  ;; label = @7
                  local.get 1
                  br_if 0 (;@7;)
                  f32.const 0x1.c28f5cp-4 (;=0.11;)
                  local.set 12
                  br 1 (;@6;)
                end
                f32.const 0x0p+0 (;=0;)
                local.set 38
                f32.const 0x0p+0 (;=0;)
                local.set 40
                block  ;; label = @7
                  local.get 57
                  local.get 8
                  i32.add
                  local.tee 33
                  i32.const -20
                  i32.add
                  f32.load
                  local.get 39
                  f32.sub
                  local.get 12
                  f32.div
                  local.tee 42
                  f32.const 0x1.eb851ep-4 (;=0.12;)
                  f32.le
                  br_if 0 (;@7;)
                  f32.const 0x1p+0 (;=1;)
                  local.get 42
                  f32.const 0x1.4p+0 (;=1.25;)
                  f32.mul
                  local.tee 40
                  local.get 40
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.get 42
                  f32.const 0x1.51eb86p-3 (;=0.165;)
                  f32.mul
                  f32.const 0x1p+0 (;=1;)
                  f32.add
                  f32.div
                  local.set 40
                end
                block  ;; label = @7
                  local.get 54
                  local.get 8
                  i32.add
                  local.tee 29
                  i32.const 20
                  i32.add
                  f32.load
                  local.get 39
                  f32.sub
                  local.get 12
                  f32.div
                  local.tee 42
                  f32.const 0x1.eb851ep-4 (;=0.12;)
                  f32.le
                  br_if 0 (;@7;)
                  f32.const 0x1p+0 (;=1;)
                  local.get 42
                  f32.const 0x1.4p+0 (;=1.25;)
                  f32.mul
                  local.tee 38
                  local.get 38
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.get 42
                  f32.const 0x1.51eb86p-3 (;=0.165;)
                  f32.mul
                  f32.const 0x1p+0 (;=1;)
                  f32.add
                  f32.div
                  local.set 38
                end
                f32.const 0x0p+0 (;=0;)
                local.set 42
                f32.const 0x0p+0 (;=0;)
                local.set 49
                block  ;; label = @7
                  local.get 33
                  i32.const 20
                  i32.add
                  f32.load
                  local.get 39
                  f32.sub
                  local.get 12
                  f32.div
                  local.tee 50
                  f32.const 0x1.eb851ep-4 (;=0.12;)
                  f32.le
                  br_if 0 (;@7;)
                  f32.const 0x1p+0 (;=1;)
                  local.get 50
                  f32.const 0x1.4p+0 (;=1.25;)
                  f32.mul
                  local.tee 49
                  local.get 49
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.get 50
                  f32.const 0x1.51eb86p-3 (;=0.165;)
                  f32.mul
                  f32.const 0x1p+0 (;=1;)
                  f32.add
                  f32.div
                  local.set 49
                end
                block  ;; label = @7
                  local.get 29
                  i32.const -20
                  i32.add
                  f32.load
                  local.get 39
                  f32.sub
                  local.get 12
                  f32.div
                  local.tee 12
                  f32.const 0x1.eb851ep-4 (;=0.12;)
                  f32.le
                  br_if 0 (;@7;)
                  f32.const 0x1p+0 (;=1;)
                  local.get 12
                  f32.const 0x1.4p+0 (;=1.25;)
                  f32.mul
                  local.tee 39
                  local.get 39
                  f32.const 0x1p+0 (;=1;)
                  f32.gt
                  select
                  f32.const 0x0p+0 (;=0;)
                  f32.max
                  local.get 12
                  f32.const 0x1.51eb86p-3 (;=0.165;)
                  f32.mul
                  f32.const 0x1p+0 (;=1;)
                  f32.add
                  f32.div
                  local.set 42
                end
                local.get 40
                local.get 10
                f32.add
                local.get 38
                f32.add
                local.get 49
                f32.add
                local.get 42
                f32.add
                local.set 10
                f32.const 0x1.1a9fbep-4 (;=0.069;)
                local.set 12
              end
              local.get 10
              local.get 12
              f32.mul
              local.set 12
            end
            block  ;; label = @5
              block  ;; label = @6
                local.get 2
                i32.const 16
                i32.shr_u
                i32.const 255
                i32.and
                f32.convert_i32_u
                local.tee 40
                local.get 2
                i32.const 255
                i32.and
                f32.convert_i32_u
                local.tee 42
                f32.add
                local.get 2
                i32.const 8
                i32.shr_u
                i32.const 255
                i32.and
                f32.convert_i32_u
                local.tee 10
                local.get 10
                f32.add
                f32.add
                f32.const 0x1.0100dcp-10 (;=0.00098039;)
                f32.mul
                local.tee 39
                local.get 39
                f32.mul
                local.tee 39
                f32.const 0x1.cp+2 (;=7;)
                f32.mul
                f32.const -0x1p+2 (;=-4;)
                f32.add
                local.get 39
                f32.const -0x1.c28f5cp-4 (;=-0.11;)
                f32.mul
                f32.const 0x1.147ae2p+0 (;=1.08;)
                f32.add
                local.get 7
                f32.convert_i32_s
                local.get 46
                f32.mul
                f32.const -0x1p-1 (;=-0.5;)
                f32.add
                local.tee 38
                local.get 38
                f32.mul
                local.get 43
                f32.add
                local.tee 38
                local.get 38
                f32.mul
                f32.const -0x1.eb851ep-2 (;=-0.48;)
                f32.mul
                f32.const 0x1p+0 (;=1;)
                f32.add
                f32.mul
                local.tee 38
                local.get 10
                f32.mul
                local.get 12
                f32.const -0x1.c7ae14p-1 (;=-0.89;)
                f32.mul
                f32.const 0x1p+0 (;=1;)
                f32.add
                f32.mul
                f32.add
                local.get 47
                local.get 36
                f32.mul
                local.tee 10
                f32.const 0x1.947ae2p-1 (;=0.79;)
                f32.mul
                f32.add
                local.tee 36
                f32.const 0x1.fep+7 (;=255;)
                local.get 36
                f32.const 0x1.fep+7 (;=255;)
                f32.lt
                select
                f32.const 0x0p+0 (;=0;)
                f32.max
                local.tee 36
                f32.abs
                f32.const 0x1p+31 (;=2.14748e+09;)
                f32.lt
                i32.eqz
                br_if 0 (;@6;)
                local.get 36
                i32.trunc_f32_s
                local.set 2
                br 1 (;@5;)
              end
              i32.const -2147483648
              local.set 2
            end
            local.get 2
            i32.const 8
            i32.shl
            local.set 2
            block  ;; label = @5
              block  ;; label = @6
                local.get 39
                f32.const 0x1.8p+3 (;=12;)
                f32.mul
                f32.const -0x1.2p+3 (;=-9;)
                f32.add
                local.get 38
                local.get 42
                f32.mul
                f32.const 0x1p+0 (;=1;)
                local.get 12
                f32.sub
                f32.mul
                f32.add
                local.get 10
                f32.add
                local.tee 36
                f32.const 0x1.fep+7 (;=255;)
                local.get 36
                f32.const 0x1.fep+7 (;=255;)
                f32.lt
                select
                f32.const 0x0p+0 (;=0;)
                f32.max
                local.tee 36
                f32.abs
                f32.const 0x1p+31 (;=2.14748e+09;)
                f32.lt
                i32.eqz
                br_if 0 (;@6;)
                local.get 36
                i32.trunc_f32_s
                local.set 33
                br 1 (;@5;)
              end
              i32.const -2147483648
              local.set 33
            end
            local.get 2
            local.get 33
            i32.or
            local.set 2
            block  ;; label = @5
              block  ;; label = @6
                local.get 39
                f32.const -0x1.4p+3 (;=-10;)
                f32.mul
                f32.const 0x1.8p+2 (;=6;)
                f32.add
                local.get 38
                local.get 40
                f32.mul
                local.get 12
                f32.const -0x1.5c28f6p-1 (;=-0.68;)
                f32.mul
                f32.const 0x1p+0 (;=1;)
                f32.add
                f32.mul
                f32.add
                local.get 10
                f32.const 0x1.0f5c28p-1 (;=0.53;)
                f32.mul
                f32.add
                local.tee 12
                f32.const 0x1.fep+7 (;=255;)
                local.get 12
                f32.const 0x1.fep+7 (;=255;)
                f32.lt
                select
                f32.const 0x0p+0 (;=0;)
                f32.max
                local.tee 12
                f32.abs
                f32.const 0x1p+31 (;=2.14748e+09;)
                f32.lt
                i32.eqz
                br_if 0 (;@6;)
                local.get 12
                i32.trunc_f32_s
                local.set 33
                br 1 (;@5;)
              end
              i32.const -2147483648
              local.set 33
            end
            local.get 0
            local.get 2
            local.get 33
            i32.const 16
            i32.shl
            i32.or
            i32.const -16777216
            i32.or
            i32.store
            local.get 8
            i32.const 4
            i32.add
            local.set 8
            local.get 5
            local.get 7
            i32.const 1
            i32.add
            local.tee 7
            i32.ne
            br_if 0 (;@4;)
          end
        end
        local.get 58
        local.get 55
        i32.add
        local.set 58
        local.get 28
        i32.const 1
        i32.add
        local.tee 28
        local.get 3
        i32.ne
        br_if 0 (;@2;)
      end
    end)
  (memory (;0;) 921)
  (global $__stack_pointer (mut i32) (i32.const 1048576))
  (global (;1;) i32 (i32.const 60313936))
  (export "memory" (memory 0))
  (export "texture" (func $texture))
  (export "begin" (func $begin))
  (export "draw" (func $draw))
  (export "finish" (func $finish))
  (export "__heap_base" (global 1)))
