/*MIT License

Copyright (c) 2026 Arjun Barrett

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
MIT License

Copyright (c) 2009 Kazuhiko Arase

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.*/
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));

const fflate=(()=>{const module={exports:{}},exports=module.exports;
!function(f){typeof module!='undefined'&&typeof exports=='object'?module.exports=f():typeof define!='undefined'&&define.amd?define(f):(typeof self!='undefined'?self:this).fflate=f()}(function(){var _e={};"use strict";_e.deflate=xt,_e.deflateSync=zt,_e.inflate=St,_e.inflateSync=At,_e.gzip=Tt,_e.compress=Tt,_e.gzipSync=It,_e.compressSync=It,_e.gunzip=Ft,_e.gunzipSync=qt,_e.zlib=jt,_e.zlibSync=Gt,_e.unzlib=Bt,_e.unzlibSync=Ht,_e.gzip=Tt,_e.compress=Tt,_e.decompress=Vt,_e.decompressSync=Yt,_e.strToU8=tn,_e.strFromU8=nn,_e.zip=mn,_e.zipSync=bn,_e.unzip=Sn,_e.unzipSync=An;var t=(typeof module!='undefined'&&typeof exports=='object'?function(_f){"use strict";var e,t,r,n=";var __w=require('worker_threads');__w.parentPort.on('message',function(m){onmessage({data:m})}),postMessage=function(m,t){__w.parentPort.postMessage(m,t)},close=process.exit;self=global";try{e=require("worker_threads"),t=e.Worker,r=e.isMarkedAsUntransferable}catch(e){}_f.default=t?function(e,o,s,a){var u=!1,i=new t(e+n,{eval:!0}).on("error",function(e){return a(e,null)}).on("message",function(e){return a(null,e)}).on("exit",function(e){e&&!u&&a(Error("exited with code "+e),null)});return i.postMessage(s),i.postMessage=function(e,n){r&&n&&(n=n.filter(function(e){return!r(e)})),t.prototype.postMessage.call(i,e,n)},i.terminate=function(){return u=!0,t.prototype.terminate.call(i)},i}:function(e,t,r,n){setImmediate(function(){return n(Error("async operations unsupported - update to Node 12+ (or Node 10-11 with the --experimental-worker CLI flag)"),null)});var o=function(){};return{terminate:o,postMessage:o}};return _f}:function(_f){"use strict";var e={};_f.default=function(r,t,s,a){var n=new Worker(e[t]||(e[t]=URL.createObjectURL(new Blob([r+';addEventListener("error",function(e){e=e.error;postMessage({$e$:[e.message,e.code,e.stack]})})'],{type:"text/javascript"}))));return n.onmessage=function(e){var r=e.data,t=r.$e$;if(t){var s=Error(t[0]);s.code=t[1],s.stack=t[2],a(s,null)}else a(null,r)},n.postMessage(s),n};return _f})({}),n=Uint8Array,r=Uint16Array,e=Int32Array,i=new n([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),o=new n([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),s=new n([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),a=function(t,n){for(var i=new r(31),o=0;o<31;++o)i[o]=n+=1<<t[o-1];var s=new e(i[30]);for(o=1;o<30;++o)for(var a=i[o];a<i[o+1];++a)s[a]=a-i[o]<<5|o;return{b:i,r:s}},u=a(i,2),h=u.b,f=u.r;h[28]=258,f[258]=28;for(var c=a(o,0),l=c.b,p=c.r,v=new r(32768),d=0;d<32768;++d){var g=(43690&d)>>1|(21845&d)<<1;v[d]=((65280&(g=(61680&(g=(52428&g)>>2|(13107&g)<<2))>>4|(3855&g)<<4))>>8|(255&g)<<8)>>1}var y=function(t,n,e){for(var i=t.length,o=0,s=new r(n);o<i;++o)t[o]&&++s[t[o]-1];var a,u=new r(n);for(o=1;o<n;++o)u[o]=u[o-1]+s[o-1]<<1;if(e){a=new r(1<<n);var h=15-n;for(o=0;o<i;++o)if(t[o])for(var f=o<<4|t[o],c=n-t[o],l=u[t[o]-1]++<<c,p=l|(1<<c)-1;l<=p;++l)a[v[l]>>h]=f}else for(a=new r(i),o=0;o<i;++o)t[o]&&(a[o]=v[u[t[o]-1]++]>>15-t[o]);return a},m=new n(288);for(d=0;d<144;++d)m[d]=8;for(d=144;d<256;++d)m[d]=9;for(d=256;d<280;++d)m[d]=7;for(d=280;d<288;++d)m[d]=8;var b=new n(32);for(d=0;d<32;++d)b[d]=5;var w=y(m,9,0),x=y(m,9,1),z=y(b,5,0),k=y(b,5,1),M=function(t){for(var n=t[0],r=1;r<t.length;++r)t[r]>n&&(n=t[r]);return n},S=function(t,n,r){var e=n/8|0;return(t[e]|t[e+1]<<8)>>(7&n)&r},A=function(t,n){var r=n/8|0;return(t[r]|t[r+1]<<8|t[r+2]<<16)>>(7&n)},D=function(t){return(t+7)/8|0},C=function(t,r,e){return(null==r||r<0)&&(r=0),(null==e||e>t.length)&&(e=t.length),new n(t.subarray(r,e))};_e.FlateErrorCode={UnexpectedEOF:0,InvalidBlockType:1,InvalidLengthLiteral:2,InvalidDistance:3,StreamFinished:4,NoStreamHandler:5,InvalidHeader:6,NoCallback:7,InvalidUTF8:8,InvalidExtraField:9,InvalidDate:10,FilenameTooLong:11,StreamFinishing:12,InvalidZipData:13,UnknownCompressionMethod:14,CommentTooLong:15};var T=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","invalid extra field","date not in range 1980-2099","filename too long","stream finishing","invalid zip data","comment too long"],I=function(t,n,r){var e=Error(n||T[t]);if(e.code=t,Error.captureStackTrace&&Error.captureStackTrace(e,I),!r)throw e;return e},U=function(t,r,e,a){var u=t.length,f=a?a.length:0,c=8*u,p=!e,v=r.i,d=p||2!=v,g=r.f||0,m=r.p||0,b=r.b||0,w=r.l,z=r.d,T=r.m,U=r.n;if(!u||g&&!w)return p?new n(0):e.subarray(0,r.b||0);p&&(e=new n(3*u));var O=function(t){var r=e.length;if(t>r){var i=new n(Math.max(2*r,t));i.set(e),e=i}};do{if(!w){g=S(t,m,1);var F=S(t,m+1,3);if(m+=3,!F){var q=t[(V=D(m)+4)-4]|t[V-3]<<8,E=V+q;if(E>u){v&&I(0);break}d&&O(b+q),e.set(t.subarray(V,Math.min(E,V+e.length-b)),b),r.b=b+=q,r.p=m=8*E,r.f=g;continue}if(1==F)w=x,z=k,T=9,U=5;else if(2==F){var Z=S(t,m,31)+257,j=S(t,m+10,15)+4,G=Z+S(t,m+5,31)+1;m+=14;for(var $=new n(G),L=new n(19),B=0;B<j;++B)L[s[B]]=S(t,m+3*B,7);m+=3*j;var H=M(L),N=(1<<H)-1,P=y(L,H,1);for(B=0;B<G;){var V,Y=P[S(t,m,N)];if(m+=15&Y,(V=Y>>4)<16)$[B++]=V;else{var J=0,K=0;for(16==V?(K=3+S(t,m,3),m+=2,J=$[B-1]):17==V?(K=3+S(t,m,7),m+=3):18==V&&(K=11+S(t,m,127),m+=7);K--;)$[B++]=J}}var Q=$.subarray(0,Z),R=$.subarray(Z);T=M(Q),U=M(R),w=y(Q,T,1),z=y(R,U,1)}else I(1);if(m>c){v&&I(0);break}}d&&O(b+131072);for(var W=(1<<T)-1,X=(1<<U)-1,_=m;;_=m){var tt=(J=w[A(t,m)&W])>>4;if((m+=15&J)>c){v&&I(0);break}if(J||I(2),tt<256)e[b++]=tt;else{if(256==tt){_=m,w=null;break}var nt=tt-254;tt>264&&(nt=S(t,m,(1<<(it=i[B=tt-257]))-1)+h[B],m+=it);var rt=z[A(t,m)&X],et=rt>>4;if(rt||I(3),m+=15&rt,R=l[et],et>3){var it=o[et];R+=A(t,m)&(1<<it)-1,m+=it}if(m>c){v&&I(0);break}d&&O(b+131072);var ot=b+nt;if(b<R){var st=f-R,at=Math.min(R,ot);for(st+b<0&&I(3);b<at;++b)e[b]=a[st+b]}for(;b<ot;++b)e[b]=e[b-R]}}r.l=w,r.p=_,r.b=b,r.f=g,w&&(g=1,r.m=T,r.d=z,r.n=U)}while(!g&&(d||b<e.length));return b!=e.length&&p?C(e,0,b):e.subarray(0,b)},O=function(t,n,r){var e=n/8|0;t[e]|=r<<=7&n,t[e+1]|=r>>8},F=function(t,n,r){var e=n/8|0;t[e]|=r<<=7&n,t[e+1]|=r>>8,t[e+2]|=r>>16},q=function(t,e){for(var i=[],o=0;o<t.length;++o)t[o]&&i.push({s:o,f:t[o]});var s=i.length,a=i.slice();if(s<=1){var u=s&&i[0].s,h=new n(u+1);return h[u]=1,{t:h,l:1}}i.sort(function(t,n){return t.f-n.f}),i.push({s:-1,f:25001});var f=i[0],c=i[1],l=0,p=1,v=2;for(i[0]={s:-1,f:f.f+c.f,l:f,r:c};p!=s-1;)f=i[i[l].f<i[v].f?l++:v++],c=i[l!=p&&i[l].f<i[v].f?l++:v++],i[p++]={s:-1,f:f.f+c.f,l:f,r:c};var d=a[0].s;for(o=1;o<s;++o)a[o].s>d&&(d=a[o].s);var g=new r(d+1),y=E(i[p-1],g,0);if(y>e){o=0;var m=0,b=y-e,w=1<<b;for(a.sort(function(t,n){return g[n.s]-g[t.s]||t.f-n.f});o<s;++o){var x=a[o].s;if(!(g[x]>e))break;m+=w-(1<<y-g[x]),g[x]=e}for(m>>=b;m>0;){var z=a[o].s;g[z]<e?m-=1<<e-g[z]++-1:++o}for(;o>=0&&m;--o){var k=a[o].s;g[k]==e&&(--g[k],++m)}y=e}return{t:new n(g),l:y}},E=function(t,n,r){return-1==t.s?Math.max(E(t.l,n,r+1),E(t.r,n,r+1)):n[t.s]=r},Z=function(t){for(var n=t.length;n&&!t[--n];);for(var e=new r(++n),i=0,o=t[0],s=1,a=function(t){e[i++]=t},u=1;u<=n;++u)if(t[u]==o&&u!=n)++s;else{if(!o&&s>2){for(;s>138;s-=138)a(32754);s>2&&(a(s>10?s-11<<5|28690:s-3<<5|12305),s=0)}else if(s>3){for(a(o),--s;s>6;s-=6)a(8304);s>2&&(a(s-3<<5|8208),s=0)}for(;s--;)a(o);s=1,o=t[u]}return{c:e.subarray(0,i),n:n}},j=function(t,n){for(var r=0,e=0;e<n.length;++e)r+=t[e]*n[e];return r},G=function(t,n,r){var e=r.length,i=D(n+2);t[i]=e,t[i+1]=e>>8,t[i+2]=255^t[i],t[i+3]=255^t[i+1];for(var o=0;o<e;++o)t[i+o+4]=r[o];return 8*(i+4+e)},$=function(t,n,e,a,u,h,f,c,l,p,v){O(n,v++,e),++u[256];for(var d=q(u,15),g=d.t,x=d.l,k=q(h,15),M=k.t,S=k.l,A=Z(g),D=A.c,C=A.n,T=Z(M),I=T.c,U=T.n,E=new r(19),$=0;$<D.length;++$)++E[31&D[$]];for($=0;$<I.length;++$)++E[31&I[$]];for(var L=q(E,7),B=L.t,H=L.l,N=19;N>4&&!B[s[N-1]];--N);var P,V,Y,J,K=p+5<<3,Q=j(u,m)+j(h,b)+f,R=j(u,g)+j(h,M)+f+14+3*N+j(E,B)+2*E[16]+3*E[17]+7*E[18];if(l>=0&&K<=Q&&K<=R)return G(n,v,t.subarray(l,l+p));if(O(n,v,1+(R<Q)),v+=2,R<Q){P=y(g,x,0),V=g,Y=y(M,S,0),J=M;var W=y(B,H,0);for(O(n,v,C-257),O(n,v+5,U-1),O(n,v+10,N-4),v+=14,$=0;$<N;++$)O(n,v+3*$,B[s[$]]);v+=3*N;for(var X=[D,I],_=0;_<2;++_){var tt=X[_];for($=0;$<tt.length;++$)O(n,v,W[rt=31&tt[$]]),v+=B[rt],rt>15&&(O(n,v,tt[$]>>5&127),v+=tt[$]>>12)}}else P=w,V=m,Y=z,J=b;for($=0;$<c;++$){var nt=a[$];if(nt>255){var rt;F(n,v,P[257+(rt=nt>>18&31)]),v+=V[rt+257],rt>7&&(O(n,v,nt>>23&31),v+=i[rt]);var et=31&nt;F(n,v,Y[et]),v+=J[et],et>3&&(F(n,v,nt>>5&8191),v+=o[et])}else F(n,v,P[nt]),v+=V[nt]}return F(n,v,P[256]),v+V[256]},L=new e([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),B=new n(0),H=function(t,s,a,u,h,c){var l=null==c.z?t.length:c.z,v=new n(u+l+5*(1+Math.ceil(l/7e3))+h),d=v.subarray(u,v.length-h),g=c.l,y=7&(c.r||0),m=c.w||0;if(s){y&&(d[0]=c.r>>3);for(var b=L[s-1],w=b>>13,x=8191&b,z=(1<<a)-1,k=c.p||new r(32768),M=c.h||new r(z+1),S=Math.ceil(a/3),A=2*S,T=function(n){return(t[n]^t[n+1]<<S^t[n+2]<<A)&z},I=new e(25e3),U=new r(288),O=new r(32),F=0,q=0,E=c.i||0,Z=0,j=m;E+2<l;++E){var B=T(E),H=32767&E,N=M[B];if(k[H]=N,M[B]=H,m<=E){var P=l-E;if((F>7e3||Z>24576)&&(P>423||!g)){y=$(t,d,0,I,U,O,q,Z,j,E-j,y),Z=F=q=0,j=E;for(var V=0;V<286;++V)U[V]=0;for(V=0;V<30;++V)O[V]=0}var Y=2,J=0,K=x,Q=H-N&32767;if(P>2&&B==T(E-Q))for(var R=Math.min(w,P)-1,W=Math.min(32767,E),X=Math.min(258,P);Q<=W&&--K&&H!=N;){if(t[E+Y]==t[E+Y-Q]){for(var _=0;_<X&&t[E+_]==t[E+_-Q];++_);if(_>Y){if(Y=_,J=Q,_>R)break;var tt=Math.min(Q,_-2),nt=0;for(V=0;V<tt;++V){var rt=E-Q+V&32767,et=rt-k[rt]&32767;et>nt&&(nt=et,N=rt)}}}Q+=(H=N)-(N=k[H])&32767}if(J){I[Z++]=268435456|f[Y]<<18|p[J];var it=31&f[Y],ot=31&p[J];q+=i[it]+o[ot],++U[257+it],++O[ot],m=E+Y,++F}else I[Z++]=t[E],++U[t[E]]}}for(E=Math.max(E,m);E<l;++E)I[Z++]=t[E],++U[t[E]];y=$(t,d,g,I,U,O,q,Z,j,E-j,y),g||(c.r=7&y|d[y/8|0]<<3,y-=7,c.h=M,c.p=k,c.i=E)}else{var st=Math.max(l,m+g);for(E=m;E<st;E+=65535){var at=E+65535;at>=l&&(d[y/8|0]=g,at=l),y=G(d,y+1,t.subarray(E,at))}c.i=l}return C(v,0,u+D(y)+h)},N=function(){for(var t=new Int32Array(256),n=0;n<256;++n){for(var r=n,e=9;--e;)r=(1&r&&-306674912)^r>>>1;t[n]=r}return t}(),P=function(){var t=-1;return{p:function(n){for(var r=t,e=0;e<n.length;++e)r=N[255&r^n[e]]^r>>>8;t=r},d:function(){return~t}}},V=function(){var t=1,n=0;return{p:function(r){for(var e=t,i=n,o=0|r.length,s=0;s!=o;){for(var a=Math.min(s+2655,o);s<a;++s)i+=e+=r[s];e=(65535&e)+15*(e>>16),i=(65535&i)+15*(i>>16)}t=e,n=i},d:function(){return(255&(t%=65521))<<24|(65280&t)<<8|(255&(n%=65521))<<8|n>>8}}},Y=function(t,r,e,i,o){if(!o&&(o={l:1},r.dictionary)){var s=r.dictionary.subarray(-32768),a=new n(s.length+t.length);a.set(s),a.set(t,s.length),t=a,o.w=s.length}return H(t,null==r.level?6:r.level,null==r.mem?o.l?Math.ceil(1.5*Math.max(8,Math.min(13,Math.log(t.length)))):20:12+r.mem,e,i,o)},J=function(t,n){var r={};for(var e in t)r[e]=t[e];for(var e in n)r[e]=n[e];return r},K=function(t,n,r){for(var e=t(),i=""+t,o=i.slice(i.indexOf("[")+1,i.lastIndexOf("]")).replace(/\s+/g,"").split(","),s=0;s<e.length;++s){var a=e[s],u=o[s];if("function"==typeof a){n+=";"+u+"=";var h=""+a;if(a.prototype)if(-1!=h.indexOf("[native code]")){var f=h.indexOf(" ",8)+1;n+=h.slice(f,h.indexOf("(",f))}else for(var c in n+=h,a.prototype)n+=";"+u+".prototype."+c+"="+a.prototype[c];else n+=h}else r[u]=a}return n},Q=[],R=function(n,r,e,i,o){if(!Q[i]){for(var s="",a={},u=0;u<n.length;++u)s=K(n[u],s,a);Q[i]={c:s,e:a}}var h=J({},Q[i].e);return(0,t.default)(Q[i].c+";$x$="+e+";onmessage=function(e){for(var k in e.data)self[k]=e.data[k];"+r+"}",i,h,o)},W=function(){return[n,r,e,i,o,s,h,l,x,k,v,T,y,M,S,A,D,C,I,U,At,et,it]},X=function(){return[n,r,e,i,o,s,f,p,w,m,z,b,v,L,B,y,O,F,q,E,Z,j,G,$,D,C,H,Y,zt,et]},_=function(){return[lt,dt,ft,P,N]},tt=function(){return[pt,vt]},nt=function(){return[gt,ft,V]},rt=function(){return[yt]},et=function(t){return postMessage(t,[t.buffer])},it=function(t){return t&&{out:t.size&&new n(t.size),dictionary:t.dictionary}},ot=function(t,n,r,e,i,o){var s=R(r,"onmessage=$x$",e,i,function(t,n){s.terminate(),o(t,n)});return s.postMessage([t,n],n.consume?[t.buffer]:[]),function(){s.terminate()}},st=function(t,n,r,e,i,o,s){var a=0,u=R(t,"var s;onmessage=function(e){var m=e.data;Array.isArray(m)?m[0]?(s.push(m[0],m[1]),postMessage([m[0].length])):s.flush(m[1]):(s=$x$(m)).ondata=function(d,f){postMessage([d,f],[d.buffer])}}",e,i,function(t,r){n.ondata||I(5),t?(u.terminate(),n.ondata(t,null,null)):Array.isArray(r)?1==r.length?(n.queuedSize-=r[0],n.ondrain&&n.ondrain(r[0]),3!=a||n.queuedSize||u.terminate()):(r[1]&&(a|=2),n.ondata(t,r[0],r[1])):s(r)});u.postMessage(r),n.queuedSize=0,n.push=function(t,r){n.ondata||I(5),a&&n.ondata(I(4,0,1),null,null),n.queuedSize+=t.length,r&&(a|=1),u.postMessage([t,r],"[object ArrayBuffer]"==Object.prototype.toString.call(t.buffer)?[t.buffer]:[])},n.terminate=function(){u.terminate()},o&&(n.flush=function(t){u.postMessage([0,t])})},at=function(t,n){return t[n]|t[n+1]<<8},ut=function(t,n){return(t[n]|t[n+1]<<8|t[n+2]<<16|t[n+3]<<24)>>>0},ht=function(t,n){return ut(t,n)+4294967296*ut(t,n+4)},ft=function(t,n,r){for(;r;++n)t[n]=r,r>>>=8},ct=function(t,n,r){for(;r;++n)r-=t[n]=r%256,r/=256},lt=function(t,n){var r=n.filename;if(t[0]=31,t[1]=139,t[2]=8,t[8]=n.level<2?4:9==n.level?2:0,t[9]=3,0!=n.mtime&&ft(t,4,Math.floor(new Date(n.mtime||Date.now())/1e3)),r){t[3]=8;for(var e=0;e<=r.length;++e)t[e+10]=r.charCodeAt(e)}},pt=function(t){31==t[0]&&139==t[1]&&8==t[2]||I(6,"invalid gzip data");var n=t[3],r=10;4&n&&(r+=2+(t[10]|t[11]<<8));for(var e=(n>>3&1)+(n>>4&1);e>0;e-=!t[r++]);return r+(2&n)},vt=function(t){var n=t.length;return(t[n-4]|t[n-3]<<8|t[n-2]<<16|t[n-1]<<24)>>>0},dt=function(t){return 10+(t.filename?t.filename.length+1:0)},gt=function(t,n){var r=n.level,e=0==r?0:r<6?1:9==r?3:2;if(t[0]=120,t[1]=e<<6|(n.dictionary&&32),t[1]|=31-(t[0]<<8|t[1])%31,n.dictionary){var i=V();i.p(n.dictionary),ft(t,2,i.d())}},yt=function(t,n){return(8!=(15&t[0])||t[0]>>4>7||(t[0]<<8|t[1])%31)&&I(6,"invalid zlib data"),(t[1]>>5&1)==+!n&&I(6,"invalid zlib data: "+(32&t[1]?"need":"unexpected")+" dictionary"),2+(t[1]>>3&4)};function mt(t,n){return"function"==typeof t&&(n=t,t={}),this.ondata=n,t}var bt=function(){function t(t,r){if("function"==typeof t&&(r=t,t={}),this.ondata=r,this.o=t||{},this.s={l:0,z:0},this.b=new n(98304),this.o.dictionary){var e=this.o.dictionary.subarray(-32768);this.b.set(e),this.s.z=this.s.w=e.length}}return t.prototype.p=function(t,n){this.ondata(Y(t,this.o,0,0,this.s),n)},t.prototype.push=function(t,r){this.ondata||I(5),this.s.l&&I(4);var e=t.length+this.s.z;if(e>this.b.length){if(e>2*this.b.length-32768){var i=new n(-32768&e);i.set(this.b.subarray(0,this.s.z)),this.b=i}var o=this.b.length-this.s.z;this.b.set(t.subarray(0,o),this.s.z),this.s.z=this.b.length,this.p(this.b,!1),this.b.set(this.b.subarray(-32768)),this.b.set(t.subarray(o),32768),this.s.z=t.length-o+32768,this.s.i=32766,this.s.w=32768}else this.b.set(t,this.s.z),this.s.z+=t.length;this.s.l=1&r,(this.s.z>this.s.w+8191||r)&&(this.p(this.b,r||!1),this.s.w=this.s.i,this.s.i-=2),r&&(this.s=this.o={l:1},this.b=B)},t.prototype.flush=function(t){if(this.ondata||I(5),this.s.l&&I(4),this.p(this.b,!1),this.s.w=this.s.i,this.s.i-=2,t){var r=new n(6);r[0]=this.s.r>>3;var e=G(r,1+(7&this.s.r),B);this.s.r=0,this.ondata(r.subarray(0,e>>3),!1)}},t}();_e.Deflate=bt;var wt=function(){return function(t,n){st([X,function(){return[bt]}],this,mt.call(this,t,n),function(t){return new bt(t)},6,1)}}();function xt(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),ot(t,n,[X],function(t){return et(zt(t.data[0],t.data[1]))},0,r)}function zt(t,n){return Y(t,n||{},0,0)}_e.AsyncDeflate=wt;var kt=function(){function t(t,r){"function"==typeof t&&(r=t,t={}),this.ondata=r;var e=t&&t.dictionary&&t.dictionary.subarray(-32768);this.s={i:0,b:e?e.length:0},this.o=new n(32768),this.p=new n(0),e&&this.o.set(e)}return t.prototype.e=function(t){if(this.ondata||I(5),this.d&&I(4),this.p.length){if(t.length){var r=new n(this.p.length+t.length);r.set(this.p),r.set(t,this.p.length),this.p=r}}else this.p=t},t.prototype.c=function(t){this.s.i=+(this.d=t||!1);var r=this.s.b,e=U(this.p,this.s,this.o);if(this.ondata(C(e,r,this.s.b),this.d),this.o=new n(e.buffer,e.byteOffset),this.s.b>262144){var i=this.o.subarray(this.s.b-32768,this.s.b);this.o.length>1048575&&(this.o=new n(524288)),this.o.set(i),this.s.b=32768}this.p=C(this.p,this.s.p/8|0),this.s.p&=7},t.prototype.push=function(t,n){this.e(t),this.c(n)},t}();_e.Inflate=kt;var Mt=function(){return function(t,n){st([W,function(){return[kt]}],this,mt.call(this,t,n),function(t){return new kt(t)},7,0)}}();function St(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),ot(t,n,[W],function(t){return et(At(t.data[0],it(t.data[1])))},1,r)}function At(t,n){return U(t,{i:2},n&&n.out,n&&n.dictionary)}_e.AsyncInflate=Mt;var Dt=function(){function t(t,n){this.c=P(),this.l=0,this.v=1,bt.call(this,t,n)}return t.prototype.push=function(t,n){this.c.p(t),this.l+=t.length,bt.prototype.push.call(this,t,n)},t.prototype.p=function(t,n){var r=Y(t,this.o,this.v&&dt(this.o),n&&8,this.s);this.v&&(lt(r,this.o),this.v=0),n&&(ft(r,r.length-8,this.c.d()),ft(r,r.length-4,this.l)),this.ondata(r,n)},t.prototype.flush=function(t){bt.prototype.flush.call(this,t)},t}();_e.Gzip=Dt,_e.Compress=Dt;var Ct=function(){return function(t,n){st([X,_,function(){return[bt,Dt]}],this,mt.call(this,t,n),function(t){return new Dt(t)},8,1)}}();function Tt(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),ot(t,n,[X,_,function(){return[It]}],function(t){return et(It(t.data[0],t.data[1]))},2,r)}function It(t,n){n||(n={});var r=P(),e=t.length;r.p(t);var i=Y(t,n,dt(n),8),o=i.length;return lt(i,n),ft(i,o-8,r.d()),ft(i,o-4,e),i}_e.AsyncGzip=Ct,_e.AsyncCompress=Ct;var Ut=function(){function t(t,n){this.v=1,this.r=0,kt.call(this,t,n)}return t.prototype.push=function(t,r){for(;;){if(kt.prototype.e.call(this,t),this.r+=t.length,this.v){var e=this.p.subarray(this.v-1),i=e.length>3?pt(e):4;if(i>e.length){if(!r)return}else this.v>1&&this.onmember&&this.onmember(this.r-e.length);this.p=e.subarray(i),this.v=0}if(kt.prototype.c.call(this,0),!this.s.f||this.s.l)break;this.v=D(this.s.p)+9,this.s={i:0},this.o=new n(0),t=new n(0)}r&&kt.prototype.c.call(this,r)},t}();_e.Gunzip=Ut;var Ot=function(){return function(t,n){var r=this;st([W,tt,function(){return[kt,Ut]}],this,mt.call(this,t,n),function(t){var n=new Ut(t);return n.onmember=function(t){return postMessage(t)},n},9,0,function(t){return r.onmember&&r.onmember(t)})}}();function Ft(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),ot(t,n,[W,tt,function(){return[qt]}],function(t){return et(qt(t.data[0],t.data[1]))},3,r)}function qt(t,r){var e=pt(t),i=t.length-e-8,o=vt(t);return(i<0||o>1032*i)&&I(6,"invalid gzip data"),U(t.subarray(e,-8),{i:2},r&&r.out||new n(o),r&&r.dictionary)}_e.AsyncGunzip=Ot;var Et=function(){function t(t,n){this.c=V(),this.v=1,bt.call(this,t,n)}return t.prototype.push=function(t,n){this.c.p(t),bt.prototype.push.call(this,t,n)},t.prototype.p=function(t,n){var r=Y(t,this.o,this.v&&(this.o.dictionary?6:2),n&&4,this.s);this.v&&(gt(r,this.o),this.v=0),n&&ft(r,r.length-4,this.c.d()),this.ondata(r,n)},t.prototype.flush=function(t){bt.prototype.flush.call(this,t)},t}();_e.Zlib=Et;var Zt=function(){return function(t,n){st([X,nt,function(){return[bt,Et]}],this,mt.call(this,t,n),function(t){return new Et(t)},10,1)}}();function jt(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),ot(t,n,[X,nt,function(){return[Gt]}],function(t){return et(Gt(t.data[0],t.data[1]))},4,r)}function Gt(t,n){n||(n={});var r=V();r.p(t);var e=Y(t,n,n.dictionary?6:2,4);return gt(e,n),ft(e,e.length-4,r.d()),e}_e.AsyncZlib=Zt;var $t=function(){function t(t,n){kt.call(this,t,n),this.v=t&&t.dictionary?2:1}return t.prototype.push=function(t,n){if(kt.prototype.e.call(this,t),this.v){if(this.p.length<6&&!n)return;this.p=this.p.subarray(yt(this.p,this.v-1)),this.v=0}n&&(this.p.length<4&&I(6,"invalid zlib data"),this.p=this.p.subarray(0,-4)),kt.prototype.c.call(this,n)},t}();_e.Unzlib=$t;var Lt=function(){return function(t,n){st([W,rt,function(){return[kt,$t]}],this,mt.call(this,t,n),function(t){return new $t(t)},11,0)}}();function Bt(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),ot(t,n,[W,rt,function(){return[Ht]}],function(t){return et(Ht(t.data[0],it(t.data[1])))},5,r)}function Ht(t,n){return U(t.subarray(yt(t,n&&n.dictionary),-4),{i:2},n&&n.out,n&&n.dictionary)}_e.AsyncUnzlib=Lt;var Nt=function(){function t(t,n){this.o=mt.call(this,t,n)||{},this.G=Ut,this.I=kt,this.Z=$t}return t.prototype.i=function(){var t=this;this.s.ondata=function(n,r){t.ondata(n,r)}},t.prototype.push=function(t,r){if(this.ondata||I(5),this.s)this.s.push(t,r);else{if(this.p&&this.p.length){var e=new n(this.p.length+t.length);e.set(this.p),e.set(t,this.p.length),this.p=e}else this.p=t;(this.p.length>2||r)&&(this.s=31==this.p[0]&&139==this.p[1]&&8==this.p[2]?new this.G(this.o):8!=(15&this.p[0])||this.p[0]>>4>7||(this.p[0]<<8|this.p[1])%31?new this.I(this.o):new this.Z(this.o),this.i(),this.s.push(this.p,r),this.p=null)}},t}();_e.Decompress=Nt;var Pt=function(){function t(t,n){Nt.call(this,t,n),this.queuedSize=0,this.G=Ot,this.I=Mt,this.Z=Lt}return t.prototype.i=function(){var t=this;this.s.ondata=function(n,r,e){t.ondata(n,r,e)},this.s.ondrain=function(n){t.queuedSize-=n,t.ondrain&&t.ondrain(n)}},t.prototype.push=function(t,n){this.queuedSize+=t.length,Nt.prototype.push.call(this,t,n)},t}();function Vt(t,n,r){return r||(r=n,n={}),"function"!=typeof r&&I(7),31==t[0]&&139==t[1]&&8==t[2]?Ft(t,n,r):8!=(15&t[0])||t[0]>>4>7||(t[0]<<8|t[1])%31?St(t,n,r):Bt(t,n,r)}function Yt(t,n){return 31==t[0]&&139==t[1]&&8==t[2]?qt(t,n):8!=(15&t[0])||t[0]>>4>7||(t[0]<<8|t[1])%31?At(t,n):Ht(t,n)}_e.AsyncDecompress=Pt;var Jt=function(t,r,e,i){for(var o in t){var s=t[o],a=r+o,u=i;Array.isArray(s)&&(u=J(i,s[1]),s=s[0]),ArrayBuffer.isView(s)?e[a]=[s,u]:(e[a+="/"]=[new n(0),u],Jt(s,a,e,i))}},Kt="undefined"!=typeof TextEncoder&&new TextEncoder,Qt="undefined"!=typeof TextDecoder&&new TextDecoder,Rt=0;try{Qt.decode(B,{stream:!0}),Rt=1}catch(t){}var Wt=function(t){for(var n="",r=0;;){var e=t[r++],i=(e>127)+(e>223)+(e>239);if(r+i>t.length)return{s:n,r:C(t,r-1)};i?3==i?(e=((15&e)<<18|(63&t[r++])<<12|(63&t[r++])<<6|63&t[r++])-65536,n+=String.fromCharCode(55296|e>>10,56320|1023&e)):n+=String.fromCharCode(1&i?(31&e)<<6|63&t[r++]:(15&e)<<12|(63&t[r++])<<6|63&t[r++]):n+=String.fromCharCode(e)}},Xt=function(){function t(t){this.ondata=t,Rt?this.t=new TextDecoder:this.p=B}return t.prototype.push=function(t,r){if(this.ondata||I(5),r=!!r,this.t)return this.ondata(this.t.decode(t,{stream:!0}),r),void(r&&(this.t.decode().length&&I(8),this.t=null));this.p||I(4);var e=new n(this.p.length+t.length);e.set(this.p),e.set(t,this.p.length);var i=Wt(e),o=i.s,s=i.r;r?(s.length&&I(8),this.p=null):this.p=s,this.ondata(o,r)},t}();_e.DecodeUTF8=Xt;var _t=function(){function t(t){this.ondata=t,this.p=""}return t.prototype.push=function(t,n){if(this.ondata||I(5),this.d&&I(4),(t=this.p+t)&&!n){var r=t.length-(55296==(64512&t.charCodeAt(t.length-1)));this.p=t.slice(r),t=t.slice(0,r)}this.ondata(tn(t),this.d=n||!1)},t}();function tn(t,r){if(r){for(var e=new n(t.length),i=0;i<t.length;++i)e[i]=t.charCodeAt(i);return e}if(Kt)return Kt.encode(t);var o=t.length,s=new n(t.length+(t.length>>1)),a=0,u=function(t){s[a++]=t};for(i=0;i<o;++i){if(a+5>s.length){var h=new n(a+8+(o-i<<1));h.set(s),s=h}var f=t.charCodeAt(i);f<128||r?u(f):f<2048?(u(192|f>>6),u(128|63&f)):f>55295&&f<57344?(u(240|(f=65536+((1023&f)<<10)|1023&t.charCodeAt(++i))>>18),u(128|f>>12&63),u(128|f>>6&63),u(128|63&f)):(u(224|f>>12),u(128|f>>6&63),u(128|63&f))}return C(s,0,a)}function nn(t,n){if(n){for(var r="",e=0;e<t.length;e+=16384)r+=String.fromCharCode.apply(null,t.subarray(e,e+16384));return r}if(Qt)return Qt.decode(t);var i=Wt(t),o=i.s;return(r=i.r).length&&I(8),o}_e.EncodeUTF8=_t;var rn=function(t){return 1==t?3:t<6?2:9==t?1:0},en=function(t,n){return n+30+at(t,n+26)+at(t,n+28)},on=function(t,n,r){return n?nn(t):r?r(t):nn(t,!0)},sn=function(t){return new Date(1980+(t>>25),(t>>21&15)-1,t>>16&31,t>>11&31,t>>5&63,(31&t)<<1)},an=function(t,n,r){var e=at(t,n+28),i=at(t,n+30),o=on(t.subarray(n+46,n+46+e),2048&at(t,n+8),r),s=n+46+e,a=un(t,s,i,ut(t,n+20),ut(t,n+24),ut(t,n+42)),u=a[0],h=a[1],f=a[2];return[at(t,n+10),sn(ut(t,n+12)),u,h,o,s+i+at(t,n+32),ut(t,n+38),f]},un=function(t,n,r,e,i,o){var s=4294967295==e,a=4294967295==i,u=4294967295==o,h=n+r;if(s+a+u)for(;n+4<h;n+=4+at(t,n+2))if(1==at(t,n))return[s?ht(t,n+4+8*a):e,a?ht(t,n+4):i,u?ht(t,n+4+8*(a+s)):o,1];return[e,i,o,0]},hn=function(t){var n=0;if(t)for(var r in t)n+=t[r].length+4;return n>65535&&I(9),n},fn=function(t,n,r){return Math.max(t,n,r)>4294967295?r<0?20:28:0},cn=function(t,r,e,i,o,s,a,u){var h=i.length,f=u&&u.length,c=e.extra,l=e.size;c&&c[1]&&I(9),ft(t,r,a>=0?33639248:67324752),r+=4,a>=0&&(t[r++]=20,t[r++]=e.os),t[r]=20,r+=2,t[r++]=e.flag<<1|(s<0&&8),t[r++]=o&&8,t[r++]=e.compression,t[r++]=e.compression>>8;var p=new Date(null==e.mtime?Date.now():e.mtime),v=p.getFullYear()-1980;if((v<0||v>119)&&I(10),ft(t,r,v<<25|p.getMonth()+1<<21|p.getDate()<<16|p.getHours()<<11|p.getMinutes()<<5|p.getSeconds()>>1),r+=4,s>=0){var d=fn(l,s,a);if(d){var g=new n(d-4);c=J(c||{},{1:g}),ct(g,0,l),ct(g,8,s),a>=0&&(ct(g,16,a),a=4294967295),l=s=4294967295}ft(t,r,e.crc),ft(t,r+4,s),ft(t,r+8,l)}for(var y in ft(t,r+12,h),ft(t,r+14,hn(c)),r+=16,a>=0&&(ft(t,r,f),ft(t,r+6,e.attrs),ft(t,r+10,a),r+=14),t.set(i,r),r+=h,c){var m=c[y],b=m.length;ft(t,r,+y),ft(t,r+2,b),t.set(m,r+4),r+=4+b}return f&&(t.set(u,r),r+=f),r},ln=function(t,n){return t>65535||n>4294967295?98:22},pn=function(t,n,r,e,i,o){(e>65535||o>4294967295)&&(ft(t,n,101075792),t[n+4]=44,t[n+12]=t[n+14]=45,ct(t,n+24,e),ct(t,n+32,e),ct(t,n+40,i),ct(t,n+48,o),ft(t,n+56,117853008),ct(t,n+64,n+r),t[n+72]=1,e=65535,i=o=4294967295,n+=76),ft(t,n,101010256),ft(t,n+8,e),ft(t,n+10,e),ft(t,n+12,i),ft(t,n+16,o)},vn=function(){function t(t){this.filename=t,this.c=P(),this.size=0,this.compression=0}return t.prototype.process=function(t,n){this.ondata(null,t,n)},t.prototype.push=function(t,n){this.ondata||I(5),this.c.p(t),this.size+=t.length,n&&(this.crc=this.c.d()),this.process(t,n||!1)},t}();_e.ZipPassThrough=vn;var dn=function(){function t(t,n){var r=this;n||(n={}),vn.call(this,t),this.d=new bt(n,function(t,n){r.ondata(null,t,n)}),this.compression=8,this.flag=rn(n.level)}return t.prototype.process=function(t,n){try{this.d.push(t,n)}catch(t){this.ondata(t,null,null)}},t.prototype.push=function(t,n){vn.prototype.push.call(this,t,n)},t}();_e.ZipDeflate=dn;var gn=function(){function t(t,n){var r=this;n||(n={}),vn.call(this,t),this.d=new wt(n,function(t,n,e){r.ondata(t,n,e)}),this.compression=8,this.flag=rn(n.level),this.terminate=this.d.terminate}return t.prototype.process=function(t,n){this.d.push(t,n)},t.prototype.push=function(t,n){vn.prototype.push.call(this,t,n)},t}();_e.AsyncZipDeflate=gn;var yn=function(){function t(t){this.ondata=t,this.u=[],this.d=1}return t.prototype.add=function(t){var r=this;this.ondata||I(5);try{2&this.d&&I(4+8*(1&this.d));var e=tn(t.filename),i=e.length,o=t.comment,s=o&&tn(o),a=s?s.length:0,u=i!=t.filename.length||s&&o.length!=a,h=i+hn(t.extra)+30;i>65535&&I(11),a>65535&&I(15);var f=new n(h);cn(f,0,t,e,u,-1,-1);var c=[f],l=function(){for(var t=0,n=c;t<n.length;t++)r.ondata(null,n[t],!1);c=[]},p=this.d;this.d=0;var v=this.u.length,d=J(t,{f:e,u:u,o:s,t:function(){t.terminate&&t.terminate()},r:function(){if(l(),p){var t=r.u[v+1];t?Mn(t.r):r.d=1}p=1}}),g=0;t.ondata=function(e,i,o){if(e)r.ondata(e,i,o),r.terminate();else if(g+=i.length,c.push(i),o){var s=Math.max(g,t.size)>4294967295,a=new n(s?24:16);ft(a,0,134695760),ft(a,4,t.crc),ct(a,8,g),ct(a,s?16:12,t.size),c.push(a),d.c=g,d.b=h+g+a.length,d.crc=t.crc,d.size=t.size,p&&d.r(),p=1}else p&&l()},this.u.push(d)}catch(t){this.ondata(t,null,null)}},t.prototype.end=function(){var t=this;2&this.d?this.ondata(I(4+8*(1&this.d),0,1),null,null):(this.d?this.e():this.u.push({r:function(){1&t.d&&(t.u.splice(-1,1),t.e())},t:function(){}}),this.d=3)},t.prototype.e=function(){for(var t=0,r=0,e=0,i=0,o=0,s=this.u;o<s.length;o++)e+=46+(f=s[o]).f.length+hn(f.extra)+fn(f.size,f.c,i)+(f.o?f.o.length:0),i+=f.b;for(var a=new n(e+ln(this.u.length,i)),u=0,h=this.u;u<h.length;u++){var f;t=cn(a,t,f=h[u],f.f,f.u,f.c,r,f.o),r+=f.b}pn(a,t,i,this.u.length,e,r),this.ondata(null,a,!0),this.d=2},t.prototype.terminate=function(){for(var t=0,n=this.u;t<n.length;t++)n[t].t();this.d=2},t}();function mn(t,r,e){e||(e=r,r={}),"function"!=typeof e&&I(7);var i=Object.create(null);Jt(t,"",i,r);var o=Object.keys(i),s=o.length,a=0,u=0,h=s,f=Array(s),c=[],l=function(){for(var t=0;t<c.length;++t)c[t]()},p=function(t,n){Mn(function(){e(t,n)})};Mn(function(){p=e});var v=function(){for(var t=new n(u+ln(h,a)),r=a,e=u-a,i=0;i<h;++i){var o=f[i];try{t.set(o.c,cn(t,o.o,o,o.f,o.u,o.c.length,-1)),a=cn(t,a,o,o.f,o.u,o.c.length,o.o,o.m)}catch(t){return p(t,null)}}pn(t,a,0,f.length,e,r),p(null,t)};s||v();for(var d,g=function(t){var n=o[t],r=i[n],e=r[0],g=r[1],y=P(),m=e.length;y.p(e);var b,w=tn(n),x=w.length,z=g.comment,k=z&&tn(z),M=k?k.length:0,S=0==g.level?0:8,A=function(r,e){if(r)t=h,l(),p(r,null);else{var i=e.length;f[t]=J(g,{size:m,crc:y.d(),c:e,f:w,m:k,u:x!=n.length||k&&z.length!=M,o:a,compression:S});var o=30+x+b+fn(m,i,-1)+i;u+=o+46+x+b+fn(m,i,a)+M,a+=o,--s||v()}};try{b=hn(g.extra),x>65535&&I(11),M>65535&&I(15),S?m<16e4?Mn(function(){try{A(null,zt(e,g))}catch(t){A(t,null)}}):c.push(xt(e,g,A)):A(null,e)}catch(t){A(t,null)}d=t},y=0;y<h;++y)g(y),y=d;return l}function bn(t,r){r||(r={});var e=Object.create(null),i=[];Jt(t,"",e,r);var o=0,s=0;for(var a in e){var u=e[a],h=u[0],f=u[1],c=0==f.level?0:8,l=(S=tn(a)).length,p=f.comment,v=p&&tn(p),d=v?v.length:0,g=hn(f.extra);l>65535&&I(11),d>65535&&I(15);var y=c?zt(h,f):h,m=y.length,b=P();b.p(h),i.push(J(f,{size:h.length,crc:b.d(),c:y,f:S,m:v,u:l!=a.length||v&&p.length!=d,o:o,compression:c}));var w=30+l+g+fn(h.length,m,-1)+m;s+=w+46+l+g+fn(h.length,m,o)+d,o+=w}for(var x=new n(s+ln(i.length,o)),z=o,k=s-o,M=0;M<i.length;++M){var S;x.set((S=i[M]).c,cn(x,S.o,S,S.f,S.u,S.c.length,-1)),o=cn(x,o,S,S.f,S.u,S.c.length,S.o,S.m)}return pn(x,o,0,i.length,k,z),x}_e.Zip=yn;var wn=function(){function t(){}return t.prototype.push=function(t,n){this.ondata(null,t,n)},t.compression=0,t}();_e.UnzipPassThrough=wn;var xn=function(){function t(){var t=this;this.i=new kt(function(n,r){t.ondata(null,n,r)})}return t.prototype.push=function(t,n){try{this.i.push(t,n)}catch(t){this.ondata(t,null,null)}},t.compression=8,t}();_e.UnzipInflate=xn;var zn=function(){function t(t,n){var r=this;n<32e4?this.i=new kt(function(t,n){r.ondata(null,t,n)}):(this.i=new Mt(function(t,n,e){r.ondata(t,n,e)}),this.terminate=this.i.terminate)}return t.prototype.push=function(t,n){this.i.terminate&&(t=C(t,0));try{this.i.push(t,n)}catch(t){this.ondata(t,null,null)}},t.compression=8,t}();_e.AsyncUnzipInflate=zn;var kn=function(){function t(t){this.onfile=t,this.k=[[]],this.o={0:wn},this.c=0,this.p=B}return t.prototype.push=function(t,r){var e=this;for(this.onfile||I(5),this.p||I(4);;)if(this.c>0){var i=Math.min(this.c,t.length),o=t.subarray(0,i);if(this.c-=i,this.d?this.d.push(o,!this.c):this.k[0].push(o),!(t=t.subarray(i)).length)break}else{var s=0,a=0,u=void 0,h=void 0;this.p.length?t.length?((h=new n(this.p.length+t.length)).set(this.p),h.set(t,this.p.length)):h=this.p:h=t;for(var f=h.length,c=this.c,l=c&&this.d,p=function(){var t=ut(h,a);if(67324752==t){s=1,u=a,v.d=null,v.c=0;var n=at(h,a+6),r=at(h,a+8),i=2048&n,o=8&n,l=at(h,a+26),p=at(h,a+28);if(f>a+30+l+p){var d=[];v.k[1]=v.k[0],v.k[0]=d,s=2;var g,y=sn(ut(h,a+10)),m=ut(h,a+18),b=ut(h,a+22),w=on(h.subarray(a+30,a+=30+l),i,v.filenameDecoder),x=un(h,a,p,m,b,0),z=x[0],k=x[1];o&&(z=-1-x[3]),a+=p,v.c=z;var M={name:w,compression:r,mtime:y,start:function(){if(M.ondata||I(5),z){var t=e.o[r];t||M.ondata(I(14,"unknown compression type "+r,1),null,null),(g=z<0?new t(w):new t(w,z,k)).ondata=function(t,n,r){M.ondata(t,n,r)};for(var n=0,i=d;n<i.length;n++)g.push(i[n],!1);e.k[0]==d&&e.c?e.d=g:g.push(B,!0)}else M.ondata(null,B,!0)},terminate:function(){g&&g.terminate&&g.terminate()}};z>=0&&(M.size=z,M.originalSize=k),v.onfile(M)}return"break"}if(c){if(134695760==t)return u=a+=12+(-2==c&&8),s=3,v.c=0,"break";if(33639248==t)return u=a,s=3,v.c=0,"break"}},v=this;a<f-4&&"break"!==p();++a);if(this.p=B,c<0){var d=h.subarray(0,s?u-12-(-2==c&&8)-(134695760==ut(h,u-16)&&4):a);l?l.push(d,!!s):this.k[+(2==s)].push(d)}if(t=h.subarray(a),s<2){this.p=t;break}}r&&(this.c&&I(13),this.p=null)},t.prototype.register=function(t){this.o[t.compression]=t},t}();_e.Unzip=kn;var Mn="function"==typeof queueMicrotask?queueMicrotask:"function"==typeof setTimeout?setTimeout:function(t){t()};function Sn(t,r,e){e||(e=r,r={}),"function"!=typeof e&&I(7);var i=[],o=function(){for(var t=0;t<i.length;++t)i[t]()},s=Object.create(null),a=function(t,n){Mn(function(){e(t,n)})};Mn(function(){a=e});for(var u=t.length,h=u-22;101010256!=ut(t,h);--h)if(h<0||u-h>65558)return a(I(13,0,1),null),o;var f=at(t,h+8),c=ut(t,h+16);if(117853008==ut(t,h-20)){var l=ht(t,h-12);101075792==ut(t,l)&&(f=ut(t,l+32),c=ht(t,l+48))}if(f)for(var p,v=f,d=r&&r.filter,g=r&&r.filenameDecoder,y=function(r){var e,h=function(t,n){t?(r=v,o(),a(t,null)):(n&&(s[e]=n),--f||a(null,s))};try{var l=an(t,c,g),y=l[0],m=l[1],b=l[2],w=l[3],x=l[4],z=l[5],k=l[6],M=en(t,l[7]);e=x,((c=z)>u||M+b>u||8==y&&w>1032*b)&&I(13),!d||d({name:e,compression:y,mtime:m,attrs:k,size:b,originalSize:w})?y?8==y?w<524288||b>.8*w?Mn(function(){try{h(null,At(t.subarray(M,M+b),{out:new n(w)}))}catch(t){h(t,null)}}):i.push(St(C(t,M,M+b),{size:w,consume:!0},h)):I(14,"unknown compression type "+y):h(null,C(t,M,M+b)):h(null,null)}catch(t){h(t,null)}p=r},m=0;m<v;++m)y(m),m=p;else a(null,s);return o}function An(t,r){for(var e=Object.create(null),i=t.length,o=i-22;101010256!=ut(t,o);--o)(o<0||i-o>65558)&&I(13);var s=at(t,o+8),a=ut(t,o+16);if(117853008==ut(t,o-20)){var u=ht(t,o-12);101075792==ut(t,u)&&(s=ut(t,u+32),a=ht(t,u+48))}if(!s)return e;for(var h=r&&r.filter,f=r&&r.filenameDecoder,c=0;c<s;++c){var l=an(t,a,f),p=l[0],v=l[1],d=l[2],g=l[3],y=l[4],m=l[5],b=l[6],w=en(t,l[7]);((a=m)>i||w+d>i||8==p&&g>1032*d)&&I(13),h&&!h({name:y,compression:p,mtime:v,attrs:b,size:d,originalSize:g})||(p?8==p?e[y]=At(t.subarray(w,w+d),{out:new n(g)}):I(14,"unknown compression type "+p):e[y]=C(t,w,w+d))}return e}return _e});;return module.exports})();
// Entradas locales. Inyectar qrcode-generator, fflate y la geometría de Scatolina.
function scatolina(url,parts,qrcode,fflate){
 if(!/^https:\/\/[!-~]+$/.test(url)||!new URL(url).hostname)throw Error('Usa un enlace HTTPS completo sin espacios ni acentos sin codificar.');
 if(url.length>62)throw Error('Enlace demasiado largo. Usa una URL de hasta 62 caracteres para mantener el módulo por encima de 0,8 mm.');
 const qr=qrcode(0,'M');qr.addData(url,'Byte');qr.make();
 const n=qr.getModuleCount(),side=33.6,pitch=side/(n+8);
 if(pitch<.8)throw Error('El enlace es demasiado largo para 35 mm. Usa un enlace más corto (máximo 62 bytes).');
 const matrix=Array.from({length:n},(_,r)=>Array.from({length:n},(_,c)=>qr.isDark(r,c)));
 const v=[],f=[];
 for(let r=0;r<n;r++)for(let c=0;c<n;){
  if(!matrix[r][c]){c++;continue}
  const start=c;while(c<n&&matrix[r][c])c++;
  const x=(start-n/2)*pitch,X=(c-n/2)*pitch,Y=(n/2-r)*pitch-.006,y=Y-pitch+.012,i=v.length;
  for(const z of [1.2,1.6])v.push([x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
  for(const face of [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]])f.push(face.map(j=>i+j));
 }
 const colors=['#FFFFFF','#DE261A','#FFC21C','#000000'],names=['Blanco','Rojo','Dorado','Negro'];
 function file(){
 const meshes=[...parts,[v,f]].map(([verts,faces],i)=>{
  let k=[0,1,2,3,0,3][i];
  return '<object type="model" id="'+(i+2)+'" pid="1" pindex="'+k+'" name="'+(i<4?'Caja':'QR')+' - '+names[k]+'"><mesh><vertices>'+verts.map(p=>'<vertex x="'+p[0]+'" y="'+p[1]+'" z="'+p[2]+'"/>').join('')+'</vertices><triangles>'+faces.map(p=>'<triangle v1="'+p[0]+'" v2="'+p[1]+'" v3="'+p[2]+'"/>').join('')+'</triangles></mesh></object>'
 }).join('');
 const group=(id,name,ids)=>'<object type="model" id="'+id+'" name="'+name+'"><components>'+ids.map(i=>'<component objectid="'+i+'"/>').join('')+'</components></object>';
 const model='<model unit="millimeter" xml:lang="es-ES" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources><basematerials id="1">'+colors.map((c,i)=>'<base name="'+names[i]+'" displaycolor="'+c+'"/>').join('')+'</basematerials>'+meshes+group(8,'Scatolina',[2,3,4,5])+group(9,'Invitacion',[6,7])+'</resources><build><item objectid="8" transform="1 0 0 0 1 0 0 0 1 25 25 0"/><item objectid="9" transform="1 0 0 0 1 0 0 0 1 70 25 0"/></build></model>';
 const xml=s=>fflate.strToU8('<?xml version="1.0" encoding="UTF-8"?>'+s);
 return fflate.zipSync({'[Content_Types].xml':xml('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'),'_rels/.rels':xml('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'),'3D/3dmodel.model':xml(model)},{level:6})
 }
 // STL por volumen. Mantiene el origen común dentro de cada conjunto.
 function stl([vertices,triangles]){
  const bytes=new Uint8Array(84+50*triangles.length),view=new DataView(bytes.buffer);
  view.setUint32(80,triangles.length,true);
  triangles.forEach(([a,b,c],i)=>{
   const A=vertices[a],B=vertices[b],C=vertices[c];
   const u=B.map((x,j)=>x-A[j]),w=C.map((x,j)=>x-A[j]);
   const normal=[0,1,2].map(j=>u[(j+1)%3]*w[(j+2)%3]-u[(j+2)%3]*w[(j+1)%3]);
   const length=Math.hypot(...normal);
   if(!length)throw Error('Triángulo degenerado');
   [...normal.map(x=>x/length),...A,...B,...C].forEach((num,k)=>view.setFloat32(84+50*i+4*k,num,true));
  });
  return bytes
 }
 function split(){
  const files={};
  ['Caja/01-Blanco','Caja/03-Rojo','Caja/04-Dorado','Caja/02-Negro','QR/01-Blanco','QR/02-Negro'].forEach((path,i)=>{
   files[path+'.stl']=stl(i===5?[v,f]:parts[i])
  });
  return fflate.zipSync(files,{level:6})
 }
 return {matrix,pitch,file,split,ink:[v,f]}
}
if(typeof module!=='undefined')module.exports=scatolina;

const parts=[[[[-16.76604,-16.3784,0.0],[-16.58492,-16.58492,0.0],[-17.04015,-15.90364,0.0],[-17.12844,-15.64352,0.0],[-17.18203,-15.37411,0.0],[-17.2,-15.1,0.0],[-16.91865,-16.15,0.0],[-16.15,-16.91865,0.0],[-15.90364,-17.04015,0.0],[-16.3784,-16.76604,0.0],[-15.64352,-17.12844,0.0],[-15.37411,-17.18203,0.0],[-15.1,-17.2,0.0],[-2.94373,-17.24,1.1],[-2.96346,-17.2,1.1],[-2.91321,-17.28568,1.1],[-2.87698,-17.32698,1.1],[-2.83568,-17.36321,1.1],[-2.74073,-17.41803,1.1],[-2.79,-17.39373,1.1],[-2.6887,-17.43569,1.1],[-2.63482,-17.44641,1.1],[-2.58,-17.45,1.1],[-16.76604,-16.3784,2.4],[-16.58492,-16.58492,2.4],[-17.04015,-15.90364,2.4],[-17.12844,-15.64352,2.4],[-17.18203,-15.37411,2.4],[-17.2,-15.1,2.4],[-16.91865,-16.15,2.4],[-16.64776,-15.56537,2.4],[-16.53205,-15.8,2.4],[-16.73185,-15.31764,2.4],[-16.78289,-15.06105,2.4],[-16.15,-16.91865,2.4],[-15.90364,-17.04015,2.4],[-16.3784,-16.76604,2.4],[-16.21421,-16.21421,2.4],[-16.01752,-16.38671,2.4],[-15.64352,-17.12844,2.4],[-15.37411,-17.18203,2.4],[-15.8,-16.53205,2.4],[-15.56537,-16.64776,2.4],[-15.31764,-16.73185,2.4],[-16.38671,-16.01752,2.4],[-16.8,-14.8,2.4],[-15.1,-17.2,2.4],[-15.06105,-16.78289,2.4],[-14.8,-16.8,2.4],[-17.00405,-16.56103,2.8],[-17.17846,-16.3,2.8],[-16.56103,-17.00405,2.8],[-16.79706,-16.79706,2.8],[-17.31731,-16.01844,2.8],[-17.41822,-15.72117,2.8],[-17.47947,-15.41326,2.8],[-17.5,-15.1,2.8],[-16.64776,-15.56537,2.8],[-16.53205,-15.8,2.8],[-16.73185,-15.31764,2.8],[-16.78289,-15.06105,2.8],[-16.3,-17.17846,2.8],[-16.01844,-17.31731,2.8],[-16.21421,-16.21421,2.8],[-16.01752,-16.38671,2.8],[-15.72117,-17.41822,2.8],[-15.41326,-17.47947,2.8],[-15.8,-16.53205,2.8],[-15.56537,-16.64776,2.8],[-15.31764,-16.73185,2.8],[-16.38671,-16.01752,2.8],[-16.8,-14.8,2.8],[-15.1,-17.5,2.8],[-15.06105,-16.78289,2.8],[-14.8,-16.8,2.8],[-17.00405,-16.56103,4.0],[-17.17846,-16.3,4.0],[-16.56103,-17.00405,4.0],[-16.79706,-16.79706,4.0],[-17.31731,-16.01844,4.0],[-17.41822,-15.72117,4.0],[-17.47947,-15.41326,4.0],[-17.5,-15.1,4.0],[-16.3,-17.17846,4.0],[-16.01844,-17.31731,4.0],[-15.72117,-17.41822,4.0],[-15.41326,-17.47947,4.0],[-15.1,-17.5,4.0],[-2.96803,-17.19073,2.4],[-2.96346,-17.2,2.4],[-2.98569,-17.1387,2.4],[-2.99641,-17.08482,2.4],[-3.0,-17.03,2.4],[-3.0,-16.8,2.4],[-2.94373,-17.24,2.8],[-2.96803,-17.19073,2.8],[-2.91321,-17.28568,2.8],[-2.87698,-17.32698,2.8],[-2.83568,-17.36321,2.8],[-2.74073,-17.41803,2.8],[-2.79,-17.39373,2.8],[-2.98569,-17.1387,2.8],[-2.99641,-17.08482,2.8],[-3.0,-17.03,2.8],[-3.0,-16.8,2.8],[-2.6887,-17.43569,2.8],[-2.63482,-17.44641,2.8],[-2.58,-17.45,2.8],[-2.27969,-17.5,2.8],[-2.23347,-17.45,2.8],[-2.23347,-17.45,3.0],[-2.12132,-17.32868,3.0],[-1.94834,-17.16878,3.0],[-1.76336,-17.02295,3.0],[-1.5675,-16.89208,3.0],[-1.36197,-16.77698,3.0],[-1.14805,-16.67836,3.0],[-0.92705,-16.59683,3.0],[-0.70034,-16.53289,3.0],[-0.4693,-16.48693,3.0],[-0.23538,-16.45925,3.0],[-2.27969,-17.5,4.0],[-2.12132,-17.32868,4.0],[-1.94834,-17.16878,4.0],[-1.76336,-17.02295,4.0],[-1.5675,-16.89208,4.0],[-1.36197,-16.77698,4.0],[-1.14805,-16.67836,4.0],[-0.92705,-16.59683,4.0],[-0.70034,-16.53289,4.0],[-0.4693,-16.48693,4.0],[-0.23538,-16.45925,4.0],[-17.2,15.1,0.0],[-17.18203,15.37411,0.0],[-17.15,15.53515,0.0],[-14.27984,18.80687,0.0],[-14.53253,19.2581,0.0],[-14.59232,19.42016,0.0],[-14.37581,18.9505,0.0],[-14.46021,19.10122,0.0],[-13.49878,18.13979,0.0],[-13.3419,18.06746,0.0],[-13.17984,18.00768,0.0],[-14.17289,18.67122,0.0],[-14.05563,18.54436,0.0],[-13.92879,18.42711,0.0],[-13.79313,18.32016,0.0],[-13.6495,18.22419,0.0],[-17.15,20.1,0.0],[-17.13567,20.46483,0.0],[-17.09275,20.82742,0.0],[-17.02152,21.18552,0.0],[-16.92241,21.53693,0.0],[-16.79604,21.87948,0.0],[-16.64318,22.21106,0.0],[-16.46478,22.52962,0.0],[-16.26193,22.8332,0.0],[-16.03589,23.11993,0.0],[-15.78805,23.38805,0.0],[-15.51993,23.63589,0.0],[-14.63921,19.58642,0.0],[-14.67291,19.75584,0.0],[-14.69322,19.92739,0.0],[-14.7,20.1,0.0],[-14.69322,20.27261,0.0],[-14.67291,20.44416,0.0],[-14.63921,20.61358,0.0],[-14.59232,20.77984,0.0],[-14.53253,20.9419,0.0],[-14.46021,21.09878,0.0],[-14.37581,21.2495,0.0],[-14.27984,21.39313,0.0],[-14.17289,21.52879,0.0],[-14.05563,21.65564,0.0],[-13.92879,21.77289,0.0],[-13.79313,21.87984,0.0],[-13.6495,21.97581,0.0],[-13.49878,22.06021,0.0],[-15.2332,23.86193,0.0],[-14.92962,24.06478,0.0],[-14.61106,24.24318,0.0],[-14.27948,24.39604,0.0],[-13.3419,22.13253,0.0],[-13.17984,22.19232,0.0],[-13.93693,24.52241,0.0],[-13.58552,24.62152,0.0],[-13.22742,24.69275,0.0],[-13.01358,17.96079,0.0],[-12.84416,17.92709,0.0],[-12.67261,17.90678,0.0],[-12.5,17.9,0.0],[-12.32739,17.90678,0.0],[-12.15584,17.92709,0.0],[-11.98642,17.96079,0.0],[-11.82016,18.00768,0.0],[-11.6581,18.06746,0.0],[-11.50122,18.13979,0.0],[-11.3505,18.22419,0.0],[-11.20687,18.32016,0.0],[-11.07121,18.42711,0.0],[-10.94437,18.54436,0.0],[-10.82711,18.67122,0.0],[-10.72016,18.80687,0.0],[-10.62419,18.9505,0.0],[-10.53979,19.10122,0.0],[-10.46747,19.2581,0.0],[-10.40768,19.42016,0.0],[-11.50122,22.06021,0.0],[-11.3505,21.97581,0.0],[-11.07121,21.77289,0.0],[-10.94437,21.65564,0.0],[-11.20687,21.87984,0.0],[-13.01358,22.23921,0.0],[-12.84416,22.27291,0.0],[-12.67261,22.29322,0.0],[-12.5,22.3,0.0],[-12.32739,22.29322,0.0],[-12.15584,22.27291,0.0],[-12.86483,24.73567,0.0],[-12.5,24.75,0.0],[-12.13517,24.73567,0.0],[-11.98642,22.23921,0.0],[-11.82016,22.19232,0.0],[-11.6581,22.13253,0.0],[-11.77258,24.69275,0.0],[-11.41448,24.62152,0.0],[-11.06307,24.52241,0.0],[-10.40768,20.77984,0.0],[-10.36079,19.58642,0.0],[-10.32709,19.75584,0.0],[-10.30678,19.92739,0.0],[-10.3,20.1,0.0],[-10.30678,20.27261,0.0],[-10.32709,20.44416,0.0],[-10.36079,20.61358,0.0],[-10.72016,21.39313,0.0],[-10.53979,21.09878,0.0],[-10.46747,20.9419,0.0],[-10.62419,21.2495,0.0],[-10.82711,21.52879,0.0],[-10.72052,24.39604,0.0],[-10.07038,24.06478,0.0],[-10.38894,24.24318,0.0],[-9.21195,23.38805,0.0],[-8.96411,23.11993,0.0],[-9.7668,23.86193,0.0],[-9.48007,23.63589,0.0],[-7.85,17.2,0.0],[-7.85,20.1,0.0],[-7.86433,20.46483,0.0],[-8.20396,21.87948,0.0],[-7.97848,21.18552,0.0],[-7.90725,20.82742,0.0],[-8.07759,21.53693,0.0],[-8.53522,22.52962,0.0],[-8.35682,22.21106,0.0],[-8.73807,22.8332,0.0],[-17.2,15.1,2.4],[-17.15,15.1,2.4],[-17.18203,15.37411,2.4],[-16.8,14.8,2.4],[-16.78289,15.06105,2.4],[-16.77514,15.1,2.4],[-17.15,15.53515,2.4],[-14.27984,18.80687,2.4],[-14.53253,19.2581,2.4],[-14.59232,19.42016,2.4],[-14.37581,18.9505,2.4],[-14.46021,19.10122,2.4],[-13.49878,18.13979,2.4],[-13.3419,18.06746,2.4],[-13.17984,18.00768,2.4],[-14.17289,18.67122,2.4],[-14.05563,18.54436,2.4],[-13.92879,18.42711,2.4],[-13.79313,18.32016,2.4],[-13.6495,18.22419,2.4],[-17.5,15.1,2.8],[-17.47947,15.41326,2.8],[-17.15,15.1,2.8],[-16.8,14.8,2.8],[-16.78289,15.06105,2.8],[-16.77514,15.1,2.8],[-17.41822,15.72117,2.8],[-17.31731,16.01844,2.8],[-17.17846,16.3,2.8],[-17.15,16.34259,2.8],[-17.15,20.1,2.4],[-17.13567,20.46483,2.4],[-17.09275,20.82742,2.4],[-17.02152,21.18552,2.4],[-16.92241,21.53693,2.4],[-16.79604,21.87948,2.4],[-16.64318,22.21106,2.4],[-16.46478,22.52962,2.4],[-16.26193,22.8332,2.4],[-16.03589,23.11993,2.4],[-15.78805,23.38805,2.4],[-15.51993,23.63589,2.4],[-14.63921,19.58642,2.4],[-14.67291,19.75584,2.4],[-14.69322,19.92739,2.4],[-14.7,20.1,2.4],[-14.69322,20.27261,2.4],[-14.67291,20.44416,2.4],[-14.63921,20.61358,2.4],[-14.59232,20.77984,2.4],[-14.53253,20.9419,2.4],[-14.46021,21.09878,2.4],[-14.37581,21.2495,2.4],[-14.27984,21.39313,2.4],[-14.17289,21.52879,2.4],[-14.05563,21.65564,2.4],[-13.92879,21.77289,2.4],[-13.79313,21.87984,2.4],[-13.6495,21.97581,2.4],[-13.49878,22.06021,2.4],[-15.2332,23.86193,2.4],[-14.92962,24.06478,2.4],[-14.61106,24.24318,2.4],[-14.27948,24.39604,2.4],[-13.3419,22.13253,2.4],[-13.17984,22.19232,2.4],[-13.93693,24.52241,2.4],[-13.58552,24.62152,2.4],[-13.22742,24.69275,2.4],[-13.01358,17.96079,2.4],[-12.84416,17.92709,2.4],[-12.67261,17.90678,2.4],[-12.5,17.9,2.4],[-12.32739,17.90678,2.4],[-12.15584,17.92709,2.4],[-11.98642,17.96079,2.4],[-11.82016,18.00768,2.4],[-11.6581,18.06746,2.4],[-11.50122,18.13979,2.4],[-11.3505,18.22419,2.4],[-11.20687,18.32016,2.4],[-11.07121,18.42711,2.4],[-10.94437,18.54436,2.4],[-10.82711,18.67122,2.4],[-10.72016,18.80687,2.4],[-10.62419,18.9505,2.4],[-10.53979,19.10122,2.4],[-10.46747,19.2581,2.4],[-10.40768,19.42016,2.4],[-11.50122,22.06021,2.4],[-11.3505,21.97581,2.4],[-11.07121,21.77289,2.4],[-10.94437,21.65564,2.4],[-11.20687,21.87984,2.4],[-13.01358,22.23921,2.4],[-12.84416,22.27291,2.4],[-12.67261,22.29322,2.4],[-12.5,22.3,2.4],[-12.32739,22.29322,2.4],[-12.15584,22.27291,2.4],[-12.86483,24.73567,2.4],[-12.5,24.75,2.4],[-12.13517,24.73567,2.4],[-11.98642,22.23921,2.4],[-11.82016,22.19232,2.4],[-11.6581,22.13253,2.4],[-11.77258,24.69275,2.4],[-11.41448,24.62152,2.4],[-11.06307,24.52241,2.4],[-10.40768,20.77984,2.4],[-10.36079,19.58642,2.4],[-10.32709,19.75584,2.4],[-10.30678,19.92739,2.4],[-10.3,20.1,2.4],[-10.30678,20.27261,2.4],[-10.32709,20.44416,2.4],[-10.36079,20.61358,2.4],[-10.72016,21.39313,2.4],[-10.53979,21.09878,2.4],[-10.46747,20.9419,2.4],[-10.62419,21.2495,2.4],[-10.82711,21.52879,2.4],[-10.72052,24.39604,2.4],[-10.07038,24.06478,2.4],[-10.38894,24.24318,2.4],[-9.21195,23.38805,2.4],[-8.96411,23.11993,2.4],[-9.7668,23.86193,2.4],[-9.48007,23.63589,2.4],[-17.5,15.1,4.0],[-17.47947,15.41326,4.0],[-17.41822,15.72117,4.0],[-17.31731,16.01844,4.0],[-17.17846,16.3,4.0],[-17.15,16.34259,4.0],[-14.27984,18.80687,4.0],[-14.53253,19.2581,4.0],[-14.59232,19.42016,4.0],[-14.37581,18.9505,4.0],[-14.46021,19.10122,4.0],[-13.49878,18.13979,4.0],[-13.3419,18.06746,4.0],[-13.17984,18.00768,4.0],[-14.17289,18.67122,4.0],[-14.05563,18.54436,4.0],[-13.92879,18.42711,4.0],[-13.79313,18.32016,4.0],[-13.6495,18.22419,4.0],[-17.15,20.1,4.0],[-17.13567,20.46483,4.0],[-17.09275,20.82742,4.0],[-17.02152,21.18552,4.0],[-16.92241,21.53693,4.0],[-16.79604,21.87948,4.0],[-16.64318,22.21106,4.0],[-16.46478,22.52962,4.0],[-16.26193,22.8332,4.0],[-16.03589,23.11993,4.0],[-15.78805,23.38805,4.0],[-15.51993,23.63589,4.0],[-14.63921,19.58642,4.0],[-14.67291,19.75584,4.0],[-14.69322,19.92739,4.0],[-14.7,20.1,4.0],[-14.69322,20.27261,4.0],[-14.67291,20.44416,4.0],[-14.63921,20.61358,4.0],[-14.59232,20.77984,4.0],[-14.53253,20.9419,4.0],[-14.46021,21.09878,4.0],[-14.37581,21.2495,4.0],[-14.27984,21.39313,4.0],[-14.17289,21.52879,4.0],[-14.05563,21.65564,4.0],[-13.92879,21.77289,4.0],[-13.79313,21.87984,4.0],[-13.6495,21.97581,4.0],[-13.49878,22.06021,4.0],[-15.2332,23.86193,4.0],[-14.92962,24.06478,4.0],[-14.61106,24.24318,4.0],[-14.27948,24.39604,4.0],[-13.3419,22.13253,4.0],[-13.17984,22.19232,4.0],[-13.93693,24.52241,4.0],[-13.58552,24.62152,4.0],[-13.22742,24.69275,4.0],[-13.01358,17.96079,4.0],[-12.84416,17.92709,4.0],[-12.67261,17.90678,4.0],[-12.5,17.9,4.0],[-12.32739,17.90678,4.0],[-12.15584,17.92709,4.0],[-11.98642,17.96079,4.0],[-11.82016,18.00768,4.0],[-11.6581,18.06746,4.0],[-11.50122,18.13979,4.0],[-11.3505,18.22419,4.0],[-11.20687,18.32016,4.0],[-11.07121,18.42711,4.0],[-10.94437,18.54436,4.0],[-10.82711,18.67122,4.0],[-10.72016,18.80687,4.0],[-10.62419,18.9505,4.0],[-10.53979,19.10122,4.0],[-10.46747,19.2581,4.0],[-10.40768,19.42016,4.0],[-11.50122,22.06021,4.0],[-11.3505,21.97581,4.0],[-11.07121,21.77289,4.0],[-10.94437,21.65564,4.0],[-11.20687,21.87984,4.0],[-13.01358,22.23921,4.0],[-12.84416,22.27291,4.0],[-12.67261,22.29322,4.0],[-12.5,22.3,4.0],[-12.32739,22.29322,4.0],[-12.15584,22.27291,4.0],[-12.86483,24.73567,4.0],[-12.5,24.75,4.0],[-12.13517,24.73567,4.0],[-11.98642,22.23921,4.0],[-11.82016,22.19232,4.0],[-11.6581,22.13253,4.0],[-11.77258,24.69275,4.0],[-11.41448,24.62152,4.0],[-11.06307,24.52241,4.0],[-10.40768,20.77984,4.0],[-10.36079,19.58642,4.0],[-10.32709,19.75584,4.0],[-10.30678,19.92739,4.0],[-10.3,20.1,4.0],[-10.30678,20.27261,4.0],[-10.32709,20.44416,4.0],[-10.36079,20.61358,4.0],[-10.72016,21.39313,4.0],[-10.53979,21.09878,4.0],[-10.46747,20.9419,4.0],[-10.62419,21.2495,4.0],[-10.82711,21.52879,4.0],[-10.72052,24.39604,4.0],[-10.07038,24.06478,4.0],[-10.38894,24.24318,4.0],[-9.21195,23.38805,4.0],[-8.96411,23.11993,4.0],[-9.7668,23.86193,4.0],[-9.48007,23.63589,4.0],[-7.85,16.8,2.4],[-7.85,17.2,2.4],[-7.85,16.8,2.8],[-7.85,17.5,2.8],[-7.85,20.1,2.4],[-7.86433,20.46483,2.4],[-8.20396,21.87948,2.4],[-7.97848,21.18552,2.4],[-7.90725,20.82742,2.4],[-8.07759,21.53693,2.4],[-8.53522,22.52962,2.4],[-8.35682,22.21106,2.4],[-8.73807,22.8332,2.4],[-7.85,17.5,4.0],[-7.85,20.1,4.0],[-7.86433,20.46483,4.0],[-8.20396,21.87948,4.0],[-7.97848,21.18552,4.0],[-7.90725,20.82742,4.0],[-8.07759,21.53693,4.0],[-8.53522,22.52962,4.0],[-8.35682,22.21106,4.0],[-8.73807,22.8332,4.0],[2.58,-17.45,1.1],[2.63482,-17.44641,1.1],[2.6887,-17.43569,1.1],[2.74073,-17.41803,1.1],[2.79,-17.39373,1.1],[2.83568,-17.36321,1.1],[2.87698,-17.32698,1.1],[2.91321,-17.28568,1.1],[2.94373,-17.24,1.1],[2.96346,-17.2,1.1],[15.1,-17.2,0.0],[15.37411,-17.18203,0.0],[15.64352,-17.12844,0.0],[15.90364,-17.04015,0.0],[16.15,-16.91865,0.0],[16.3784,-16.76604,0.0],[16.58492,-16.58492,0.0],[16.76604,-16.3784,0.0],[16.91865,-16.15,0.0],[17.04015,-15.90364,0.0],[17.12844,-15.64352,0.0],[17.18203,-15.37411,0.0],[17.2,-15.1,0.0],[2.96803,-17.19073,2.4],[2.96346,-17.2,2.4],[2.98569,-17.1387,2.4],[2.99641,-17.08482,2.4],[3.0,-17.03,2.4],[3.0,-16.8,2.4],[2.23347,-17.45,2.8],[2.27969,-17.5,2.8],[2.58,-17.45,2.8],[2.63482,-17.44641,2.8],[2.6887,-17.43569,2.8],[2.74073,-17.41803,2.8],[2.79,-17.39373,2.8],[2.83568,-17.36321,2.8],[2.87698,-17.32698,2.8],[2.91321,-17.28568,2.8],[2.94373,-17.24,2.8],[2.96803,-17.19073,2.8],[2.98569,-17.1387,2.8],[2.99641,-17.08482,2.8],[3.0,-17.03,2.8],[3.0,-16.8,2.8],[0.0,-16.45,3.0],[0.23538,-16.45925,3.0],[0.4693,-16.48693,3.0],[0.70034,-16.53289,3.0],[0.92705,-16.59683,3.0],[1.5675,-16.89208,3.0],[1.14805,-16.67836,3.0],[1.36197,-16.77698,3.0],[1.76336,-17.02295,3.0],[2.12132,-17.32868,3.0],[1.94834,-17.16878,3.0],[2.23347,-17.45,3.0],[0.0,-16.45,4.0],[0.23538,-16.45925,4.0],[0.4693,-16.48693,4.0],[0.70034,-16.53289,4.0],[0.92705,-16.59683,4.0],[1.5675,-16.89208,4.0],[1.14805,-16.67836,4.0],[1.36197,-16.77698,4.0],[1.76336,-17.02295,4.0],[2.12132,-17.32868,4.0],[1.94834,-17.16878,4.0],[2.27969,-17.5,4.0],[15.1,-17.2,2.4],[14.8,-16.8,2.4],[15.06105,-16.78289,2.4],[15.37411,-17.18203,2.4],[15.64352,-17.12844,2.4],[15.31764,-16.73185,2.4],[15.56537,-16.64776,2.4],[15.8,-16.53205,2.4],[15.90364,-17.04015,2.4],[16.15,-16.91865,2.4],[16.01752,-16.38671,2.4],[16.3784,-16.76604,2.4],[16.21421,-16.21421,2.4],[16.38671,-16.01752,2.4],[16.58492,-16.58492,2.4],[16.76604,-16.3784,2.4],[16.53205,-15.8,2.4],[16.64776,-15.56537,2.4],[16.91865,-16.15,2.4],[16.73185,-15.31764,2.4],[16.78289,-15.06105,2.4],[17.04015,-15.90364,2.4],[17.12844,-15.64352,2.4],[17.18203,-15.37411,2.4],[17.2,-15.1,2.4],[16.8,-14.8,2.4],[15.1,-17.5,2.8],[14.8,-16.8,2.8],[15.06105,-16.78289,2.8],[15.41326,-17.47947,2.8],[15.72117,-17.41822,2.8],[15.31764,-16.73185,2.8],[15.56537,-16.64776,2.8],[15.8,-16.53205,2.8],[16.01844,-17.31731,2.8],[16.3,-17.17846,2.8],[16.01752,-16.38671,2.8],[16.21421,-16.21421,2.8],[16.38671,-16.01752,2.8],[16.56103,-17.00405,2.8],[16.79706,-16.79706,2.8],[17.00405,-16.56103,2.8],[17.17846,-16.3,2.8],[16.53205,-15.8,2.8],[16.64776,-15.56537,2.8],[16.73185,-15.31764,2.8],[16.78289,-15.06105,2.8],[17.31731,-16.01844,2.8],[17.41822,-15.72117,2.8],[17.47947,-15.41326,2.8],[17.5,-15.1,2.8],[16.8,-14.8,2.8],[15.1,-17.5,4.0],[15.41326,-17.47947,4.0],[15.72117,-17.41822,4.0],[16.01844,-17.31731,4.0],[16.3,-17.17846,4.0],[16.56103,-17.00405,4.0],[16.79706,-16.79706,4.0],[17.00405,-16.56103,4.0],[17.17846,-16.3,4.0],[17.31731,-16.01844,4.0],[17.41822,-15.72117,4.0],[17.47947,-15.41326,4.0],[17.5,-15.1,4.0],[15.1,17.2,0.0],[16.3784,16.76604,0.0],[17.2,15.1,0.0],[17.18203,15.37411,0.0],[16.91865,16.15,0.0],[16.58492,16.58492,0.0],[16.76604,16.3784,0.0],[17.12844,15.64352,0.0],[17.04015,15.90364,0.0],[15.37411,17.18203,0.0],[15.64352,17.12844,0.0],[15.90364,17.04015,0.0],[16.15,16.91865,0.0],[14.8,16.8,2.4],[15.06105,16.78289,2.4],[15.1,17.2,2.4],[15.31764,16.73185,2.4],[15.56537,16.64776,2.4],[15.8,16.53205,2.4],[16.38671,16.01752,2.4],[16.01752,16.38671,2.4],[16.21421,16.21421,2.4],[16.3784,16.76604,2.4],[16.8,14.8,2.4],[16.78289,15.06105,2.4],[16.73185,15.31764,2.4],[17.2,15.1,2.4],[17.18203,15.37411,2.4],[16.53205,15.8,2.4],[16.64776,15.56537,2.4],[16.91865,16.15,2.4],[16.58492,16.58492,2.4],[16.76604,16.3784,2.4],[17.12844,15.64352,2.4],[17.04015,15.90364,2.4],[15.37411,17.18203,2.4],[15.64352,17.12844,2.4],[15.90364,17.04015,2.4],[16.15,16.91865,2.4],[14.8,16.8,2.8],[15.06105,16.78289,2.8],[15.1,17.5,2.8],[15.31764,16.73185,2.8],[15.56537,16.64776,2.8],[15.8,16.53205,2.8],[16.38671,16.01752,2.8],[16.01752,16.38671,2.8],[16.21421,16.21421,2.8],[16.8,14.8,2.8],[16.78289,15.06105,2.8],[16.73185,15.31764,2.8],[17.5,15.1,2.8],[17.47947,15.41326,2.8],[16.53205,15.8,2.8],[16.64776,15.56537,2.8],[16.79706,16.79706,2.8],[17.41822,15.72117,2.8],[17.31731,16.01844,2.8],[17.17846,16.3,2.8],[17.00405,16.56103,2.8],[15.41326,17.47947,2.8],[15.72117,17.41822,2.8],[16.01844,17.31731,2.8],[16.3,17.17846,2.8],[16.56103,17.00405,2.8],[15.1,17.5,4.0],[17.5,15.1,4.0],[17.47947,15.41326,4.0],[16.79706,16.79706,4.0],[17.41822,15.72117,4.0],[17.31731,16.01844,4.0],[17.17846,16.3,4.0],[17.00405,16.56103,4.0],[15.41326,17.47947,4.0],[15.72117,17.41822,4.0],[16.01844,17.31731,4.0],[16.3,17.17846,4.0],[16.56103,17.00405,4.0]],[[15,17,16],[17,18,19],[17,21,18],[18,21,20],[13,14,536],[15,13,536],[17,529,21],[21,527,22],[15,536,17],[13,89,14],[15,94,13],[15,16,96],[16,17,97],[17,19,98],[19,18,100],[18,20,99],[20,21,105],[21,22,106],[22,527,109],[44,58,31],[57,30,31],[59,32,30],[32,60,33],[33,71,45],[44,70,58],[31,58,57],[59,60,32],[33,60,71],[59,30,57],[38,63,37],[41,64,38],[41,42,67],[68,42,43],[38,64,63],[41,67,64],[67,42,68],[68,43,69],[37,70,44],[37,63,70],[49,50,52],[50,56,61],[51,52,61],[50,61,52],[50,53,54],[50,54,56],[54,55,56],[56,59,57],[56,60,59],[56,71,60],[56,70,63],[56,58,70],[56,57,58],[61,65,62],[56,72,61],[56,63,72],[61,72,65],[65,72,66],[72,67,68],[72,68,69],[72,63,64],[72,64,67],[69,43,47],[47,48,73],[69,47,73],[73,48,74],[72,69,73],[72,73,74],[72,74,104],[74,48,93],[49,76,50],[51,78,52],[51,61,77],[49,52,75],[50,79,53],[53,80,54],[54,81,55],[55,82,56],[61,62,83],[62,65,84],[65,66,85],[66,72,86],[50,76,79],[49,75,76],[51,77,78],[52,78,75],[53,79,80],[54,80,81],[55,81,82],[61,83,77],[62,84,83],[65,85,84],[66,86,85],[75,78,76],[76,83,82],[77,83,78],[76,78,83],[76,80,79],[76,82,80],[80,82,81],[83,84,85],[82,83,87],[83,85,87],[85,86,87],[72,87,86],[72,108,87],[82,87,131],[45,71,280],[56,280,71],[56,82,386],[104,74,93],[72,94,96],[72,101,95],[72,95,94],[72,102,101],[72,103,102],[72,98,100],[72,96,97],[72,97,98],[72,100,99],[72,99,105],[72,104,103],[72,105,106],[72,106,108],[13,95,89],[13,94,95],[15,96,94],[16,97,96],[17,98,97],[19,100,98],[18,99,100],[20,105,99],[21,106,105],[22,107,106],[22,109,107],[95,88,89],[101,90,88],[102,91,90],[103,92,91],[92,104,93],[101,88,95],[102,90,101],[102,103,91],[103,104,92],[108,106,107],[108,107,109],[108,109,110],[110,109,583],[87,108,121],[87,121,122],[87,122,123],[87,123,124],[87,124,125],[87,125,126],[87,126,127],[87,127,128],[87,128,129],[82,131,584],[87,129,130],[87,130,131],[108,110,121],[110,112,111],[110,116,112],[112,114,113],[116,114,112],[116,115,114],[116,118,117],[110,581,116],[116,573,118],[118,120,119],[118,573,120],[122,110,111],[122,111,112],[124,112,113],[125,113,114],[126,114,115],[127,115,116],[128,116,117],[128,117,118],[130,118,119],[131,119,120],[584,120,572],[121,110,122],[122,112,123],[123,112,124],[124,113,125],[125,114,126],[126,115,127],[127,116,128],[128,118,129],[129,118,130],[130,119,131],[131,120,584],[82,584,517],[280,260,45],[56,277,280],[56,386,277],[82,517,386],[279,258,262],[281,261,260],[282,262,261],[279,262,282],[281,260,280],[282,261,281],[279,286,258],[277,279,280],[280,279,281],[279,282,281],[277,278,284],[278,283,284],[277,286,279],[277,284,286],[284,285,286],[405,263,258],[287,263,405],[393,265,266],[395,267,268],[392,264,267],[396,268,265],[398,270,269],[399,271,270],[402,274,273],[401,273,272],[400,272,264],[403,275,274],[404,276,275],[397,269,276],[287,405,288],[407,289,288],[408,290,289],[409,291,290],[410,292,291],[411,293,292],[412,294,293],[413,295,294],[414,296,295],[415,297,296],[416,298,297],[435,317,298],[417,299,300],[394,266,299],[418,300,301],[419,301,302],[420,302,303],[421,303,304],[422,304,305],[423,305,306],[424,306,307],[425,307,308],[426,308,309],[427,309,310],[428,310,311],[429,311,312],[430,312,313],[431,313,314],[432,314,315],[433,315,316],[434,316,321],[436,318,317],[437,319,318],[438,320,319],[439,321,322],[441,323,320],[442,324,323],[443,325,324],[444,326,271],[445,327,326],[446,328,327],[447,329,328],[448,330,329],[449,331,330],[450,332,331],[451,333,332],[452,334,333],[453,335,334],[454,336,335],[455,337,336],[456,338,337],[457,339,338],[458,340,339],[459,341,340],[460,342,341],[461,343,342],[462,344,343],[463,345,344],[480,362,346],[464,346,347],[465,347,350],[466,348,349],[468,350,348],[440,322,351],[469,351,352],[470,352,353],[471,353,354],[472,354,355],[473,355,356],[474,356,360],[475,357,325],[476,358,357],[477,359,358],[478,360,361],[479,361,362],[481,363,359],[482,364,363],[483,365,364],[484,366,373],[485,367,345],[486,368,367],[487,369,368],[488,370,369],[489,371,370],[490,372,371],[491,373,372],[492,374,377],[494,376,366],[493,375,376],[495,377,375],[467,349,378],[496,378,374],[497,379,365],[499,381,379],[502,384,380],[498,380,381],[501,383,382],[526,516,383],[503,385,384],[500,382,385],[277,387,278],[278,388,283],[283,389,284],[284,390,285],[285,391,286],[405,258,286],[392,400,264],[393,396,265],[393,266,394],[395,268,396],[392,267,395],[397,398,269],[398,399,270],[400,401,272],[401,402,273],[402,403,274],[403,404,275],[397,276,404],[277,386,387],[278,387,388],[283,388,389],[284,389,390],[285,390,391],[386,389,387],[387,389,388],[386,391,389],[389,391,390],[386,446,391],[391,405,286],[391,403,405],[395,396,405],[391,404,403],[391,397,404],[391,399,398],[391,444,399],[391,445,444],[391,446,445],[391,398,397],[400,405,401],[401,405,402],[392,395,405],[392,405,400],[402,405,403],[406,288,405],[406,407,288],[407,408,289],[408,409,290],[409,410,291],[410,411,292],[411,412,293],[412,413,294],[413,414,295],[414,415,296],[415,416,297],[416,435,298],[417,300,418],[394,299,417],[418,301,419],[419,302,420],[420,303,421],[421,304,422],[422,305,423],[423,306,424],[424,307,425],[425,308,426],[426,309,427],[427,310,428],[428,311,429],[429,312,430],[430,313,431],[431,314,432],[432,315,433],[433,316,434],[434,321,439],[435,436,317],[436,437,318],[437,438,319],[439,322,440],[438,441,320],[441,442,323],[442,443,324],[405,407,406],[405,409,407],[407,409,408],[405,412,409],[409,412,410],[394,417,405],[393,405,396],[393,394,405],[405,417,418],[405,418,419],[405,419,420],[405,420,421],[405,421,422],[405,422,423],[405,423,412],[410,412,411],[412,414,413],[412,416,414],[412,429,416],[414,416,415],[412,423,424],[412,424,425],[412,425,426],[412,426,427],[412,427,428],[412,428,429],[416,429,430],[416,430,431],[416,431,432],[416,432,433],[416,433,438],[416,436,435],[416,438,436],[436,438,437],[433,434,438],[434,439,438],[438,439,440],[438,440,469],[438,442,441],[438,469,475],[438,475,442],[442,475,443],[399,444,271],[444,445,326],[445,446,327],[446,447,328],[447,448,329],[448,449,330],[449,450,331],[450,451,332],[451,452,333],[452,453,334],[453,454,335],[454,455,336],[455,456,337],[456,457,338],[457,458,339],[458,459,340],[459,460,341],[460,461,342],[461,462,343],[462,463,344],[386,517,446],[446,517,447],[447,517,448],[448,517,449],[449,517,450],[450,517,451],[451,517,452],[452,517,453],[453,517,454],[454,517,455],[455,517,456],[456,517,457],[457,517,458],[458,517,459],[459,517,460],[460,518,461],[460,517,518],[464,480,346],[464,347,465],[465,350,468],[466,349,467],[466,468,348],[440,351,469],[469,352,470],[470,353,471],[471,354,472],[472,355,473],[473,356,474],[474,360,478],[443,475,325],[475,476,357],[476,477,358],[478,361,479],[479,362,480],[477,481,359],[481,482,363],[482,483,364],[483,497,365],[463,485,345],[485,486,367],[486,487,368],[487,488,369],[488,489,370],[489,490,371],[490,491,372],[484,373,491],[492,496,374],[484,494,366],[493,376,494],[493,495,375],[492,377,495],[467,378,496],[497,499,379],[498,502,380],[498,381,499],[500,501,382],[501,526,383],[502,503,384],[500,385,503],[469,470,475],[470,471,475],[471,472,475],[472,473,475],[473,474,475],[475,477,476],[474,478,497],[478,479,497],[479,480,497],[464,497,480],[464,465,497],[474,497,475],[475,497,477],[477,482,481],[477,497,482],[482,497,483],[492,525,496],[492,495,525],[461,518,462],[462,518,463],[463,518,485],[485,518,486],[486,518,487],[487,518,488],[488,518,489],[489,518,490],[490,518,491],[484,491,525],[493,494,525],[484,525,494],[493,525,495],[491,518,525],[465,468,503],[466,503,468],[467,496,503],[466,467,503],[465,503,497],[497,498,499],[497,503,498],[496,525,503],[500,503,526],[503,525,526],[500,526,501],[498,503,502],[505,506,504],[508,506,505],[508,507,506],[518,508,509],[519,509,512],[520,510,515],[522,512,511],[521,511,513],[523,513,510],[524,514,516],[525,515,514],[506,700,504],[506,507,700],[517,507,508],[517,508,518],[518,509,519],[519,512,522],[520,515,525],[521,522,511],[521,513,523],[520,523,510],[524,516,526],[524,525,514],[518,519,522],[520,525,523],[518,522,525],[521,523,522],[522,523,525],[524,526,525],[517,726,507],[21,529,527],[17,536,529],[527,529,528],[529,531,530],[529,533,531],[531,533,532],[529,536,533],[533,535,534],[533,536,535],[535,536,551],[527,528,558],[528,529,559],[529,530,560],[530,531,561],[531,532,562],[532,533,563],[533,534,564],[534,535,565],[527,556,109],[535,551,566],[527,558,556],[528,559,558],[529,560,559],[530,561,560],[531,562,561],[532,563,562],[533,564,563],[534,565,564],[535,566,565],[583,109,556],[550,566,551],[552,567,550],[553,568,552],[554,569,553],[555,570,554],[550,567,566],[552,568,567],[553,569,568],[554,570,569],[555,571,570],[557,556,558],[557,558,559],[557,583,556],[555,597,571],[557,559,622],[622,559,560],[622,560,561],[622,561,562],[622,562,563],[622,563,564],[622,564,565],[622,565,566],[622,566,567],[622,567,568],[622,568,569],[622,569,570],[622,570,571],[120,573,572],[116,582,573],[573,576,574],[583,581,110],[581,582,116],[574,576,575],[573,579,576],[577,579,580],[576,579,578],[582,579,573],[582,580,579],[585,572,573],[586,573,574],[587,574,575],[588,575,576],[590,576,578],[589,579,577],[591,578,579],[592,577,580],[594,580,582],[593,581,583],[593,582,581],[557,593,583],[584,572,585],[585,573,586],[586,574,587],[587,575,588],[588,576,590],[589,577,592],[590,578,591],[589,591,579],[592,580,594],[593,594,582],[557,595,593],[557,622,595],[586,587,648],[585,586,648],[587,588,648],[588,590,648],[590,591,648],[589,648,591],[592,594,648],[589,592,648],[593,648,594],[593,595,648],[584,585,660],[597,623,571],[622,571,623],[597,598,623],[601,624,598],[598,624,623],[601,627,624],[622,623,624],[622,624,627],[602,627,601],[602,603,628],[629,603,606],[632,606,608],[602,628,627],[628,603,629],[629,606,632],[632,608,633],[633,608,609],[633,609,634],[634,609,612],[639,612,613],[615,640,613],[615,616,641],[621,642,616],[634,612,639],[613,640,639],[615,641,640],[616,642,641],[621,647,642],[622,626,625],[622,627,628],[622,628,629],[622,631,626],[622,629,632],[622,632,633],[626,631,630],[622,638,631],[622,633,646],[631,636,635],[622,646,638],[631,638,636],[636,638,637],[646,633,634],[646,634,639],[646,639,640],[638,644,643],[638,646,644],[646,640,641],[646,641,642],[646,642,647],[644,646,645],[595,622,648],[585,648,660],[622,625,648],[625,626,649],[626,630,650],[630,631,651],[631,635,652],[635,636,653],[636,637,654],[637,638,655],[638,643,656],[643,644,657],[644,645,658],[645,646,659],[625,649,648],[626,650,649],[630,651,650],[631,652,651],[635,653,652],[636,654,653],[637,655,654],[638,656,655],[643,657,656],[644,658,657],[645,659,658],[646,660,659],[648,649,650],[648,650,652],[650,651,652],[648,652,656],[652,653,654],[648,656,660],[652,654,656],[654,655,656],[656,657,658],[656,658,660],[658,659,660],[621,684,647],[646,647,712],[584,660,727],[646,712,660],[517,584,727],[674,504,700],[702,700,507],[702,507,726],[517,727,726],[684,709,647],[712,647,709],[660,712,727],[674,701,675],[675,703,677],[674,700,701],[675,701,703],[702,701,700],[702,703,701],[677,704,678],[705,679,678],[706,680,682],[707,681,679],[708,682,681],[677,703,704],[678,704,705],[706,682,708],[707,679,705],[708,681,707],[684,685,709],[685,686,710],[690,711,686],[690,715,711],[685,710,709],[686,711,710],[690,689,715],[714,689,680],[715,689,714],[714,680,706],[702,707,705],[702,708,707],[702,712,708],[702,724,712],[712,715,714],[712,709,710],[712,710,711],[712,711,715],[712,717,713],[712,714,706],[712,706,708],[716,719,724],[712,719,717],[717,719,718],[712,724,719],[716,720,719],[702,704,703],[702,705,704],[702,721,722],[702,722,724],[722,723,724],[716,724,725],[702,734,721],[712,713,727],[716,733,720],[713,717,728],[717,718,730],[718,719,731],[719,720,732],[721,735,722],[722,736,723],[723,737,724],[724,738,725],[716,725,729],[702,726,734],[713,728,727],[716,729,733],[717,730,728],[718,731,730],[720,733,732],[719,732,731],[726,727,737],[727,728,730],[729,737,732],[727,730,732],[730,731,732],[727,732,737],[729,732,733],[721,734,735],[722,735,736],[723,736,737],[724,737,738],[725,738,729],[726,735,734],[726,737,735],[735,737,736],[729,738,737],[0,6,1],[1,6,7],[2,3,6],[3,5,6],[3,4,5],[5,7,6],[7,10,8],[1,7,9],[5,12,7],[7,12,10],[10,12,11],[0,29,6],[0,1,23],[1,9,24],[2,6,25],[2,26,3],[3,27,4],[4,28,5],[7,8,34],[7,36,9],[8,10,35],[10,11,39],[11,12,40],[0,23,29],[1,24,23],[9,36,24],[6,29,25],[3,26,27],[2,25,26],[4,27,28],[7,34,36],[8,35,34],[10,39,35],[11,40,39],[12,46,40],[12,14,46],[5,132,12],[5,28,257],[12,536,14],[46,14,89],[23,24,29],[24,34,29],[25,29,26],[26,29,28],[26,28,27],[28,29,34],[28,34,31],[28,30,32],[28,31,30],[28,32,33],[28,33,45],[34,35,39],[24,36,34],[34,44,31],[34,37,44],[34,41,38],[34,38,37],[34,39,46],[34,46,42],[39,40,46],[46,43,42],[34,42,41],[46,47,43],[46,48,47],[46,89,48],[28,45,257],[88,48,89],[90,91,48],[88,90,48],[91,92,48],[92,93,48],[5,257,132],[132,133,134],[132,134,188],[134,148,140],[138,148,139],[134,140,141],[134,141,142],[134,187,188],[134,142,187],[143,144,148],[144,145,148],[135,148,138],[135,143,148],[145,146,148],[146,147,148],[140,148,147],[132,259,133],[133,263,134],[134,287,148],[136,137,265],[138,139,267],[135,138,264],[136,268,139],[140,270,141],[141,271,142],[144,274,145],[143,273,144],[135,272,143],[145,275,146],[146,276,147],[140,147,269],[148,149,150],[148,150,152],[150,151,152],[152,153,155],[148,152,165],[137,148,160],[136,139,148],[136,148,137],[148,161,160],[148,162,161],[148,163,162],[148,164,163],[148,165,164],[152,166,165],[152,167,166],[152,168,167],[152,157,169],[153,154,155],[152,155,157],[155,156,157],[157,158,159],[157,159,179],[152,169,168],[157,170,169],[157,171,170],[157,172,171],[157,173,172],[157,179,174],[157,174,173],[159,178,179],[179,180,181],[179,181,185],[174,179,175],[175,179,176],[176,179,177],[177,179,182],[182,185,183],[183,185,212],[185,213,212],[179,185,182],[181,184,185],[185,186,218],[148,288,149],[149,289,150],[150,290,151],[151,291,152],[152,292,153],[153,293,154],[154,294,155],[155,295,156],[156,296,157],[157,297,158],[158,298,159],[159,317,178],[160,161,299],[137,160,266],[161,162,300],[162,163,301],[163,164,302],[164,165,303],[165,166,304],[166,167,305],[167,168,306],[168,169,307],[169,170,308],[170,171,309],[171,172,310],[172,173,311],[173,174,312],[174,175,313],[175,176,314],[176,177,315],[177,182,316],[178,318,179],[179,319,180],[180,320,181],[182,183,321],[181,323,184],[184,324,185],[185,325,186],[132,188,247],[188,189,247],[189,190,247],[190,191,247],[191,192,247],[192,193,247],[193,194,247],[194,195,247],[195,196,247],[196,197,247],[197,198,247],[198,199,247],[199,200,247],[200,201,247],[201,202,247],[202,203,248],[203,204,248],[202,248,247],[142,326,187],[187,327,188],[188,328,189],[189,329,190],[190,330,191],[191,331,192],[192,332,193],[193,333,194],[194,334,195],[195,335,196],[196,336,197],[197,337,198],[198,338,199],[199,339,200],[200,340,201],[201,341,202],[202,342,203],[203,343,204],[204,344,205],[205,345,206],[185,214,213],[214,220,215],[215,220,216],[217,220,221],[216,220,217],[185,220,214],[185,218,220],[218,219,220],[221,240,222],[222,240,223],[207,223,240],[207,240,208],[220,240,221],[220,224,225],[220,225,240],[225,226,240],[235,239,255],[235,255,238],[204,205,248],[205,206,248],[206,228,248],[228,229,248],[229,230,248],[230,231,248],[231,232,248],[232,233,248],[233,234,248],[227,255,234],[236,255,237],[227,237,255],[236,238,255],[234,255,248],[208,246,211],[209,211,246],[210,246,239],[209,246,210],[208,240,246],[240,242,241],[240,241,246],[239,246,255],[243,256,246],[246,256,255],[243,244,256],[241,245,246],[207,362,223],[207,208,346],[208,211,347],[209,210,348],[209,350,211],[183,212,322],[212,213,351],[213,214,352],[214,215,353],[215,216,354],[216,217,355],[217,221,356],[186,357,218],[218,358,219],[219,359,220],[221,222,360],[222,223,361],[220,363,224],[224,364,225],[225,365,226],[227,234,366],[206,367,228],[228,368,229],[229,369,230],[230,370,231],[231,371,232],[232,372,233],[233,373,234],[235,238,374],[227,376,237],[236,237,375],[236,377,238],[210,239,349],[235,378,239],[226,379,240],[240,381,242],[241,384,245],[241,242,380],[243,383,244],[244,516,256],[245,385,246],[243,246,382],[132,257,259],[133,259,263],[134,263,287],[135,264,272],[136,265,268],[137,266,265],[139,268,267],[138,267,264],[140,269,270],[141,270,271],[143,272,273],[144,273,274],[145,274,275],[146,275,276],[147,276,269],[148,287,288],[149,288,289],[150,289,290],[151,290,291],[152,291,292],[153,292,293],[154,293,294],[155,294,295],[156,295,296],[157,296,297],[158,297,298],[159,298,317],[161,300,299],[160,299,266],[162,301,300],[163,302,301],[164,303,302],[165,304,303],[166,305,304],[167,306,305],[168,307,306],[169,308,307],[170,309,308],[171,310,309],[172,311,310],[173,312,311],[174,313,312],[175,314,313],[176,315,314],[177,316,315],[182,321,316],[178,317,318],[179,318,319],[180,319,320],[183,322,321],[181,320,323],[184,323,324],[185,324,325],[142,271,326],[187,326,327],[188,327,328],[189,328,329],[190,329,330],[191,330,331],[192,331,332],[193,332,333],[194,333,334],[195,334,335],[196,335,336],[197,336,337],[198,337,338],[199,338,339],[200,339,340],[201,340,341],[202,341,342],[203,342,343],[204,343,344],[205,344,345],[207,346,362],[208,347,346],[211,350,347],[210,349,348],[209,348,350],[212,351,322],[213,352,351],[214,353,352],[215,354,353],[216,355,354],[217,356,355],[221,360,356],[186,325,357],[218,357,358],[219,358,359],[222,361,360],[223,362,361],[220,359,363],[224,363,364],[225,364,365],[226,365,379],[206,345,367],[228,367,368],[229,368,369],[230,369,370],[231,370,371],[232,371,372],[233,372,373],[234,373,366],[235,374,378],[227,366,376],[237,376,375],[236,375,377],[238,377,374],[239,378,349],[240,379,381],[241,380,384],[242,381,380],[243,382,383],[244,383,516],[245,384,385],[246,385,382],[12,132,663],[247,248,505],[248,252,249],[250,253,255],[248,255,252],[251,252,253],[252,255,253],[254,255,256],[248,249,508],[249,252,509],[250,255,510],[251,512,252],[251,253,511],[250,513,253],[254,256,514],[254,515,255],[132,247,663],[248,508,505],[249,509,508],[252,512,509],[255,515,510],[251,511,512],[253,513,511],[250,510,513],[256,516,514],[254,514,515],[247,505,676],[257,45,260],[257,261,258],[257,258,263],[257,263,259],[257,260,261],[262,258,261],[676,505,504],[12,537,536],[12,549,537],[596,551,536],[12,663,549],[537,539,538],[537,541,539],[539,541,540],[537,545,541],[541,543,542],[537,549,545],[541,545,543],[543,545,544],[545,547,546],[545,549,547],[547,549,548],[537,538,596],[538,539,599],[539,540,600],[540,541,604],[541,542,605],[542,543,607],[543,544,610],[544,545,611],[545,546,614],[546,547,617],[547,548,618],[548,549,619],[537,596,536],[538,599,596],[539,600,599],[540,604,600],[541,605,604],[542,607,605],[543,610,607],[544,611,610],[545,614,611],[546,617,614],[547,618,617],[548,619,618],[549,620,619],[549,663,620],[550,551,597],[553,552,597],[552,550,597],[554,553,597],[555,554,597],[596,597,551],[596,598,597],[596,601,598],[596,599,600],[596,602,601],[596,600,605],[596,603,602],[600,604,605],[596,614,603],[596,605,614],[605,607,610],[614,606,603],[614,608,606],[605,610,614],[610,611,614],[614,609,608],[614,612,609],[614,613,612],[614,620,613],[620,615,613],[620,616,615],[620,621,616],[614,617,618],[614,618,620],[618,619,620],[620,684,621],[247,661,663],[247,676,661],[620,663,687],[661,673,663],[662,666,673],[663,668,664],[663,673,665],[665,673,666],[665,666,667],[663,665,668],[665,669,668],[661,670,671],[661,671,673],[671,672,673],[661,696,670],[662,673,683],[663,664,687],[664,668,688],[662,692,666],[666,693,667],[665,667,691],[668,669,694],[665,695,669],[670,697,671],[671,698,672],[672,699,673],[661,676,696],[664,688,687],[662,683,692],[666,692,693],[667,693,691],[669,695,694],[668,694,688],[665,691,695],[670,696,697],[671,697,698],[672,698,699],[673,699,683],[676,504,674],[620,687,684],[676,674,675],[676,675,677],[699,678,679],[699,679,681],[699,681,682],[699,682,680],[699,680,689],[683,699,692],[687,685,684],[687,686,685],[687,689,690],[687,690,686],[687,688,694],[687,699,689],[687,691,699],[691,692,699],[691,693,692],[687,694,691],[691,694,695],[676,677,678],[676,697,696],[676,678,699],[676,699,697],[697,699,698]]],[[[-13.58124,-13.83,4.0],[-13.54523,-13.87107,4.0],[-13.57107,-13.84523,4.0],[-13.559,-13.85899,4.0],[-13.53,-13.88124,4.0],[-13.51358,-13.88934,4.0],[-13.59523,-13.79624,4.0],[-13.58934,-13.81358,4.0],[-13.6,-13.76,4.0],[-13.5988,-13.77827,4.0],[-13.47827,-13.8988,4.0],[-13.46,-13.9,4.0],[-13.49623,-13.89523,4.0],[-12.14,-13.9,4.0],[-12.12173,-13.8988,4.0],[-12.10377,-13.89523,4.0],[-12.08642,-13.88934,4.0],[-12.07,-13.88124,4.0],[-12.05477,-13.87107,4.0],[-12.04101,-13.85899,4.0],[-13.6,-12.44,4.0],[-13.5988,-12.42173,4.0],[-13.58934,-12.38642,4.0],[-13.59523,-12.40377,4.0],[-13.58124,-12.37,4.0],[-13.559,-12.34101,4.0],[-13.57107,-12.35477,4.0],[-13.54523,-12.32893,4.0],[-13.51358,-12.31066,4.0],[-13.53,-12.31876,4.0],[-13.49623,-12.30477,4.0],[-13.46,-12.3,4.0],[-13.47827,-12.3012,4.0],[-12.14,-12.3,4.0],[-12.10377,-12.30477,4.0],[-12.12173,-12.3012,4.0],[-12.07,-12.31876,4.0],[-12.08642,-12.31066,4.0],[-12.04101,-12.34101,4.0],[-12.05477,-12.32893,4.0],[-15.45,-6.5,4.0],[-14.30169,-7.00169,4.0],[-14.30169,-5.99831,4.0],[-13.8,-8.15,4.0],[-13.29831,-7.00169,4.0],[-13.29831,-5.99831,4.0],[-12.15,-6.5,4.0],[-11.98124,-15.43,4.0],[-11.99523,-15.39623,4.0],[-11.98934,-15.41358,4.0],[-12.0,-15.36,4.0],[-11.9988,-15.37827,4.0],[-11.94523,-15.47107,4.0],[-11.97107,-15.44523,4.0],[-11.95899,-15.45899,4.0],[-11.93,-15.48124,4.0],[-11.91358,-15.48934,4.0],[-11.89623,-15.49523,4.0],[-11.87827,-15.4988,4.0],[-11.86,-15.5,4.0],[-12.0,-14.04,4.0],[-11.9988,-14.02173,4.0],[-11.98934,-13.98642,4.0],[-11.99523,-14.00377,4.0],[-11.98124,-13.97,4.0],[-12.02893,-13.84523,4.0],[-12.01876,-13.83,4.0],[-11.95899,-13.941,4.0],[-11.97107,-13.95477,4.0],[-11.94523,-13.92893,4.0],[-11.91358,-13.91066,4.0],[-11.93,-13.91876,4.0],[-12.01066,-13.81358,4.0],[-12.00477,-13.79624,4.0],[-12.0012,-13.77827,4.0],[-12.0,-13.76,4.0],[-11.89623,-13.90477,4.0],[-11.86,-13.9,4.0],[-11.87827,-13.9012,4.0],[-10.54,-15.5,4.0],[-10.52173,-15.4988,4.0],[-10.50377,-15.49523,4.0],[-10.48642,-15.48934,4.0],[-10.47,-15.48124,4.0],[-10.45477,-15.47107,4.0],[-10.441,-15.45899,4.0],[-10.42893,-15.44523,4.0],[-10.41876,-15.43,4.0],[-10.41066,-15.41358,4.0],[-10.40477,-15.39623,4.0],[-10.4012,-15.37827,4.0],[-10.4,-15.36,4.0],[-10.40477,-14.00377,4.0],[-10.41066,-13.98642,4.0],[-10.4,-14.04,4.0],[-10.4012,-14.02173,4.0],[-10.54,-13.9,4.0],[-10.50377,-13.90477,4.0],[-10.52173,-13.9012,4.0],[-10.47,-13.91876,4.0],[-10.48642,-13.91066,4.0],[-10.441,-13.941,4.0],[-10.45477,-13.92893,4.0],[-10.41876,-13.97,4.0],[-10.42893,-13.95477,4.0],[-10.38124,-13.83,4.0],[-10.34523,-13.87107,4.0],[-10.37107,-13.84523,4.0],[-10.35899,-13.85899,4.0],[-10.33,-13.88124,4.0],[-10.31358,-13.88934,4.0],[-10.39523,-13.79624,4.0],[-10.38934,-13.81358,4.0],[-10.4,-13.76,4.0],[-10.3988,-13.77827,4.0],[-10.27827,-13.8988,4.0],[-10.26,-13.9,4.0],[-10.29624,-13.89523,4.0],[-12.00477,-12.40377,4.0],[-12.01066,-12.38642,4.0],[-12.0,-12.44,4.0],[-12.0012,-12.42173,4.0],[-12.01876,-12.37,4.0],[-12.02893,-12.35477,4.0],[-10.4,-12.44,4.0],[-10.3988,-12.42173,4.0],[-10.38934,-12.38642,4.0],[-10.39523,-12.40377,4.0],[-10.38124,-12.37,4.0],[-10.35899,-12.34101,4.0],[-10.37107,-12.35477,4.0],[-10.34523,-12.32893,4.0],[-10.31358,-12.31066,4.0],[-10.33,-12.31876,4.0],[-10.29624,-12.30477,4.0],[-10.26,-12.3,4.0],[-10.27827,-12.3012,4.0],[-8.78124,-15.43,4.0],[-8.79523,-15.39623,4.0],[-8.78934,-15.41358,4.0],[-8.8,-15.36,4.0],[-8.7988,-15.37827,4.0],[-8.74523,-15.47107,4.0],[-8.77107,-15.44523,4.0],[-8.759,-15.45899,4.0],[-8.73,-15.48124,4.0],[-8.71358,-15.48934,4.0],[-8.69623,-15.49523,4.0],[-8.67827,-15.4988,4.0],[-8.66,-15.5,4.0],[-8.94,-13.9,4.0],[-8.92173,-13.8988,4.0],[-8.90377,-13.89523,4.0],[-8.88642,-13.88934,4.0],[-8.87,-13.88124,4.0],[-8.85477,-13.87107,4.0],[-8.84101,-13.85899,4.0],[-8.8,-14.04,4.0],[-8.7988,-14.02173,4.0],[-8.78934,-13.98642,4.0],[-8.79523,-14.00377,4.0],[-8.78124,-13.97,4.0],[-8.82893,-13.84523,4.0],[-8.81876,-13.83,4.0],[-8.759,-13.941,4.0],[-8.77107,-13.95477,4.0],[-8.74523,-13.92893,4.0],[-8.71358,-13.91066,4.0],[-8.73,-13.91876,4.0],[-8.81066,-13.81358,4.0],[-8.80477,-13.79624,4.0],[-8.8012,-13.77827,4.0],[-8.8,-13.76,4.0],[-8.69623,-13.90477,4.0],[-8.66,-13.9,4.0],[-8.67827,-13.9012,4.0],[-8.94,-12.3,4.0],[-8.90377,-12.30477,4.0],[-8.92173,-12.3012,4.0],[-8.87,-12.31876,4.0],[-8.88642,-12.31066,4.0],[-8.84101,-12.34101,4.0],[-8.85477,-12.32893,4.0],[-8.81066,-12.38642,4.0],[-8.8,-12.44,4.0],[-8.8012,-12.42173,4.0],[-8.80477,-12.40377,4.0],[-8.81876,-12.37,4.0],[-8.82893,-12.35477,4.0],[-13.8,-4.85,4.0],[-14.50187,-0.42864,4.0],[-14.56274,-0.34485,4.0],[-14.58806,-0.29963,4.0],[-14.60976,-0.25257,4.0],[-14.53395,-0.38794,4.0],[-14.6277,-0.20395,4.0],[-14.65187,-0.10325,4.0],[-14.64176,-0.15407,4.0],[-14.65797,-0.05178,4.0],[-14.66,0.0,4.0],[-14.65797,0.05178,4.0],[-14.65187,0.10325,4.0],[-14.64176,0.15407,4.0],[-14.6277,0.20395,4.0],[-14.60976,0.25257,4.0],[-14.58806,0.29963,4.0],[-14.56274,0.34485,4.0],[-14.34485,-0.56274,4.0],[-14.29963,-0.58806,4.0],[-14.25257,-0.60976,4.0],[-14.46669,-0.46669,4.0],[-14.42864,-0.50187,4.0],[-14.38794,-0.53395,4.0],[-14.20395,-0.6277,4.0],[-14.15407,-0.64176,4.0],[-14.10325,-0.65187,4.0],[-14.05178,-0.65797,4.0],[-14.53395,0.38794,4.0],[-14.50187,0.42864,4.0],[-14.46669,0.46669,4.0],[-14.42864,0.50187,4.0],[-14.38794,0.53395,4.0],[-14.34485,0.56274,4.0],[-14.29963,0.58806,4.0],[-14.25257,0.60976,4.0],[-14.20395,0.6277,4.0],[-14.15407,0.64176,4.0],[-14.10325,0.65187,4.0],[-14.05178,0.65797,4.0],[-14.0,-0.66,4.0],[-13.94822,-0.65797,4.0],[-13.89675,-0.65187,4.0],[-13.84593,-0.64176,4.0],[-13.79605,-0.6277,4.0],[-13.74743,-0.60976,4.0],[-13.70037,-0.58806,4.0],[-13.65515,-0.56274,4.0],[-13.61206,-0.53395,4.0],[-13.57136,-0.50187,4.0],[-13.53331,-0.46669,4.0],[-13.49813,-0.42864,4.0],[-13.46605,-0.38794,4.0],[-13.43726,-0.34485,4.0],[-13.41194,-0.29963,4.0],[-13.39024,-0.25257,4.0],[-13.3723,-0.20395,4.0],[-13.35824,-0.15407,4.0],[-13.34813,-0.10325,4.0],[-13.34203,-0.05178,4.0],[-13.34,0.0,4.0],[-13.34203,0.05178,4.0],[-13.39024,0.25257,4.0],[-13.43726,0.34485,4.0],[-13.41194,0.29963,4.0],[-13.34813,0.10325,4.0],[-13.35824,0.15407,4.0],[-13.3723,0.20395,4.0],[-14.0,0.66,4.0],[-13.94822,0.65797,4.0],[-13.89675,0.65187,4.0],[-13.84593,0.64176,4.0],[-13.79605,0.6277,4.0],[-13.70037,0.58806,4.0],[-13.74743,0.60976,4.0],[-13.65515,0.56274,4.0],[-13.57136,0.50187,4.0],[-13.53331,0.46669,4.0],[-13.61206,0.53395,4.0],[-13.49813,0.42864,4.0],[-13.46605,0.38794,4.0],[-7.34,-15.5,4.0],[-7.32173,-15.4988,4.0],[-7.30377,-15.49523,4.0],[-7.28642,-15.48934,4.0],[-7.27,-15.48124,4.0],[-7.25477,-15.47107,4.0],[-7.241,-15.45899,4.0],[-7.22893,-15.44523,4.0],[-7.21876,-15.43,4.0],[-7.21066,-15.41358,4.0],[-7.20477,-15.39623,4.0],[-7.2012,-15.37827,4.0],[-7.2,-15.36,4.0],[-7.21066,-13.98642,4.0],[-7.2,-14.04,4.0],[-7.2012,-14.02173,4.0],[-7.20477,-14.00377,4.0],[-7.34,-13.9,4.0],[-7.30377,-13.90477,4.0],[-7.32173,-13.9012,4.0],[-7.27,-13.91876,4.0],[-7.28642,-13.91066,4.0],[-7.241,-13.941,4.0],[-7.25477,-13.92893,4.0],[-7.21876,-13.97,4.0],[-7.22893,-13.95477,4.0],[-7.18124,-13.83,4.0],[-7.14523,-13.87107,4.0],[-7.17107,-13.84523,4.0],[-7.159,-13.85899,4.0],[-7.13,-13.88124,4.0],[-7.11358,-13.88934,4.0],[-7.19523,-13.79624,4.0],[-7.18934,-13.81358,4.0],[-7.2,-13.76,4.0],[-7.1988,-13.77827,4.0],[-7.07827,-13.8988,4.0],[-7.06,-13.9,4.0],[-7.09623,-13.89523,4.0],[-7.2,-12.44,4.0],[-7.1988,-12.42173,4.0],[-7.18934,-12.38642,4.0],[-7.19523,-12.40377,4.0],[-7.18124,-12.37,4.0],[-7.159,-12.34101,4.0],[-7.17107,-12.35477,4.0],[-7.14523,-12.32893,4.0],[-7.11358,-12.31066,4.0],[-7.13,-12.31876,4.0],[-7.09623,-12.30477,4.0],[-7.06,-12.3,4.0],[-7.07827,-12.3012,4.0],[-5.58124,-15.43,4.0],[-5.59523,-15.39623,4.0],[-5.58934,-15.41358,4.0],[-5.6,-15.36,4.0],[-5.5988,-15.37827,4.0],[-5.54523,-15.47107,4.0],[-5.57107,-15.44523,4.0],[-5.55899,-15.45899,4.0],[-5.53,-15.48124,4.0],[-5.51358,-15.48934,4.0],[-5.49623,-15.49523,4.0],[-5.47827,-15.4988,4.0],[-5.46,-15.5,4.0],[-5.74,-13.9,4.0],[-5.72173,-13.8988,4.0],[-5.70377,-13.89523,4.0],[-5.68642,-13.88934,4.0],[-5.67,-13.88124,4.0],[-5.65477,-13.87107,4.0],[-5.64101,-13.85899,4.0],[-5.6,-14.04,4.0],[-5.5988,-14.02173,4.0],[-5.58934,-13.98642,4.0],[-5.59523,-14.00377,4.0],[-5.58124,-13.97,4.0],[-5.62893,-13.84523,4.0],[-5.61876,-13.83,4.0],[-5.55899,-13.941,4.0],[-5.57107,-13.95477,4.0],[-5.54523,-13.92893,4.0],[-5.53,-13.91876,4.0],[-5.61066,-13.81358,4.0],[-5.60477,-13.79624,4.0],[-5.6012,-13.77827,4.0],[-5.6,-13.76,4.0],[-5.49623,-13.90477,4.0],[-5.51358,-13.91066,4.0],[-5.46,-13.9,4.0],[-5.47827,-13.9012,4.0],[-5.74,-12.3,4.0],[-5.70377,-12.30477,4.0],[-5.72173,-12.3012,4.0],[-5.67,-12.31876,4.0],[-5.68642,-12.31066,4.0],[-5.64101,-12.34101,4.0],[-5.65477,-12.32893,4.0],[-5.61066,-12.38642,4.0],[-5.6,-12.44,4.0],[-5.6012,-12.42173,4.0],[-5.60477,-12.40377,4.0],[-5.61876,-12.37,4.0],[-5.62893,-12.35477,4.0],[-4.14,-15.5,4.0],[-4.12173,-15.4988,4.0],[-4.10377,-15.49523,4.0],[-4.08642,-15.48934,4.0],[-4.07,-15.48124,4.0],[-4.05477,-15.47107,4.0],[-4.04101,-15.45899,4.0],[-4.02893,-15.44523,4.0],[-4.01876,-15.43,4.0],[-4.01066,-15.41358,4.0],[-4.00477,-15.39623,4.0],[-4.0012,-15.37827,4.0],[-4.0,-15.36,4.0],[-4.01066,-13.98642,4.0],[-4.0,-14.04,4.0],[-4.0012,-14.02173,4.0],[-4.00477,-14.00377,4.0],[-4.14,-13.9,4.0],[-4.10377,-13.90477,4.0],[-4.12173,-13.9012,4.0],[-4.07,-13.91876,4.0],[-4.08642,-13.91066,4.0],[-4.04101,-13.941,4.0],[-4.05477,-13.92893,4.0],[-4.01876,-13.97,4.0],[-4.02893,-13.95477,4.0],[-3.98124,-13.83,4.0],[-3.97107,-13.84523,4.0],[-3.95899,-13.85899,4.0],[-3.94523,-13.87107,4.0],[-3.93,-13.88124,4.0],[-3.99523,-13.79624,4.0],[-3.98934,-13.81358,4.0],[-4.0,-13.76,4.0],[-3.9988,-13.77827,4.0],[-3.87827,-13.8988,4.0],[-3.86,-13.9,4.0],[-3.91358,-13.88934,4.0],[-3.89623,-13.89523,4.0],[-2.54,-13.9,4.0],[-2.52173,-13.8988,4.0],[-2.50377,-13.89523,4.0],[-2.48642,-13.88934,4.0],[-2.47,-13.88124,4.0],[-2.45477,-13.87107,4.0],[-2.441,-13.85899,4.0],[-2.42893,-13.84523,4.0],[-2.41876,-13.83,4.0],[-2.41066,-13.81358,4.0],[-2.40477,-13.79624,4.0],[-2.4012,-13.77827,4.0],[-2.4,-13.76,4.0],[-4.0,-12.44,4.0],[-3.9988,-12.42173,4.0],[-3.98934,-12.38642,4.0],[-3.99523,-12.40377,4.0],[-3.98124,-12.37,4.0],[-3.95899,-12.34101,4.0],[-3.97107,-12.35477,4.0],[-3.93,-12.31876,4.0],[-3.94523,-12.32893,4.0],[-3.89623,-12.30477,4.0],[-3.91358,-12.31066,4.0],[-3.86,-12.3,4.0],[-3.87827,-12.3012,4.0],[-2.54,-12.3,4.0],[-2.50377,-12.30477,4.0],[-2.52173,-12.3012,4.0],[-2.47,-12.31876,4.0],[-2.48642,-12.31066,4.0],[-2.441,-12.34101,4.0],[-2.45477,-12.32893,4.0],[-2.41066,-12.38642,4.0],[-2.4,-12.44,4.0],[-2.4012,-12.42173,4.0],[-2.40477,-12.40377,4.0],[-2.41876,-12.37,4.0],[-2.42893,-12.35477,4.0],[-13.58124,-13.83,4.4],[-13.54523,-13.87107,4.4],[-13.57107,-13.84523,4.4],[-13.559,-13.85899,4.4],[-13.53,-13.88124,4.4],[-13.51358,-13.88934,4.4],[-13.59523,-13.79624,4.4],[-13.58934,-13.81358,4.4],[-13.6,-13.76,4.4],[-13.5988,-13.77827,4.4],[-13.47827,-13.8988,4.4],[-13.46,-13.9,4.4],[-13.49623,-13.89523,4.4],[-12.14,-13.9,4.4],[-12.12173,-13.8988,4.4],[-12.10377,-13.89523,4.4],[-12.08642,-13.88934,4.4],[-12.07,-13.88124,4.4],[-12.05477,-13.87107,4.4],[-12.04101,-13.85899,4.4],[-13.6,-12.44,4.4],[-13.5988,-12.42173,4.4],[-13.58934,-12.38642,4.4],[-13.59523,-12.40377,4.4],[-13.58124,-12.37,4.4],[-13.559,-12.34101,4.4],[-13.57107,-12.35477,4.4],[-13.54523,-12.32893,4.4],[-13.51358,-12.31066,4.4],[-13.53,-12.31876,4.4],[-13.49623,-12.30477,4.4],[-13.46,-12.3,4.4],[-13.47827,-12.3012,4.4],[-12.14,-12.3,4.4],[-12.10377,-12.30477,4.4],[-12.12173,-12.3012,4.4],[-12.07,-12.31876,4.4],[-12.08642,-12.31066,4.4],[-12.04101,-12.34101,4.4],[-12.05477,-12.32893,4.4],[-15.45,-6.5,4.4],[-14.30169,-7.00169,4.4],[-14.30169,-5.99831,4.4],[-13.8,-8.15,4.4],[-13.29831,-7.00169,4.4],[-13.29831,-5.99831,4.4],[-12.15,-6.5,4.4],[-11.98124,-15.43,4.4],[-11.99523,-15.39623,4.4],[-11.98934,-15.41358,4.4],[-12.0,-15.36,4.4],[-11.9988,-15.37827,4.4],[-11.94523,-15.47107,4.4],[-11.97107,-15.44523,4.4],[-11.95899,-15.45899,4.4],[-11.93,-15.48124,4.4],[-11.91358,-15.48934,4.4],[-11.89623,-15.49523,4.4],[-11.87827,-15.4988,4.4],[-11.86,-15.5,4.4],[-12.0,-14.04,4.4],[-11.9988,-14.02173,4.4],[-11.98934,-13.98642,4.4],[-11.99523,-14.00377,4.4],[-11.98124,-13.97,4.4],[-12.02893,-13.84523,4.4],[-12.01876,-13.83,4.4],[-11.95899,-13.941,4.4],[-11.97107,-13.95477,4.4],[-11.94523,-13.92893,4.4],[-11.91358,-13.91066,4.4],[-11.93,-13.91876,4.4],[-12.01066,-13.81358,4.4],[-12.00477,-13.79624,4.4],[-12.0012,-13.77827,4.4],[-12.0,-13.76,4.4],[-11.89623,-13.90477,4.4],[-11.86,-13.9,4.4],[-11.87827,-13.9012,4.4],[-10.54,-15.5,4.4],[-10.52173,-15.4988,4.4],[-10.50377,-15.49523,4.4],[-10.48642,-15.48934,4.4],[-10.47,-15.48124,4.4],[-10.45477,-15.47107,4.4],[-10.441,-15.45899,4.4],[-10.42893,-15.44523,4.4],[-10.41876,-15.43,4.4],[-10.41066,-15.41358,4.4],[-10.40477,-15.39623,4.4],[-10.4012,-15.37827,4.4],[-10.4,-15.36,4.4],[-10.40477,-14.00377,4.4],[-10.41066,-13.98642,4.4],[-10.4,-14.04,4.4],[-10.4012,-14.02173,4.4],[-10.54,-13.9,4.4],[-10.50377,-13.90477,4.4],[-10.52173,-13.9012,4.4],[-10.47,-13.91876,4.4],[-10.48642,-13.91066,4.4],[-10.441,-13.941,4.4],[-10.45477,-13.92893,4.4],[-10.41876,-13.97,4.4],[-10.42893,-13.95477,4.4],[-10.38124,-13.83,4.4],[-10.34523,-13.87107,4.4],[-10.37107,-13.84523,4.4],[-10.35899,-13.85899,4.4],[-10.33,-13.88124,4.4],[-10.31358,-13.88934,4.4],[-10.39523,-13.79624,4.4],[-10.38934,-13.81358,4.4],[-10.4,-13.76,4.4],[-10.3988,-13.77827,4.4],[-10.27827,-13.8988,4.4],[-10.26,-13.9,4.4],[-10.29624,-13.89523,4.4],[-12.00477,-12.40377,4.4],[-12.01066,-12.38642,4.4],[-12.0,-12.44,4.4],[-12.0012,-12.42173,4.4],[-12.01876,-12.37,4.4],[-12.02893,-12.35477,4.4],[-10.4,-12.44,4.4],[-10.3988,-12.42173,4.4],[-10.38934,-12.38642,4.4],[-10.39523,-12.40377,4.4],[-10.38124,-12.37,4.4],[-10.35899,-12.34101,4.4],[-10.37107,-12.35477,4.4],[-10.34523,-12.32893,4.4],[-10.31358,-12.31066,4.4],[-10.33,-12.31876,4.4],[-10.29624,-12.30477,4.4],[-10.26,-12.3,4.4],[-10.27827,-12.3012,4.4],[-8.78124,-15.43,4.4],[-8.79523,-15.39623,4.4],[-8.78934,-15.41358,4.4],[-8.8,-15.36,4.4],[-8.7988,-15.37827,4.4],[-8.74523,-15.47107,4.4],[-8.77107,-15.44523,4.4],[-8.759,-15.45899,4.4],[-8.73,-15.48124,4.4],[-8.71358,-15.48934,4.4],[-8.69623,-15.49523,4.4],[-8.67827,-15.4988,4.4],[-8.66,-15.5,4.4],[-8.94,-13.9,4.4],[-8.92173,-13.8988,4.4],[-8.90377,-13.89523,4.4],[-8.88642,-13.88934,4.4],[-8.87,-13.88124,4.4],[-8.85477,-13.87107,4.4],[-8.84101,-13.85899,4.4],[-8.8,-14.04,4.4],[-8.7988,-14.02173,4.4],[-8.78934,-13.98642,4.4],[-8.79523,-14.00377,4.4],[-8.78124,-13.97,4.4],[-8.82893,-13.84523,4.4],[-8.81876,-13.83,4.4],[-8.759,-13.941,4.4],[-8.77107,-13.95477,4.4],[-8.74523,-13.92893,4.4],[-8.71358,-13.91066,4.4],[-8.73,-13.91876,4.4],[-8.81066,-13.81358,4.4],[-8.80477,-13.79624,4.4],[-8.8012,-13.77827,4.4],[-8.8,-13.76,4.4],[-8.69623,-13.90477,4.4],[-8.66,-13.9,4.4],[-8.67827,-13.9012,4.4],[-8.94,-12.3,4.4],[-8.90377,-12.30477,4.4],[-8.92173,-12.3012,4.4],[-8.87,-12.31876,4.4],[-8.88642,-12.31066,4.4],[-8.84101,-12.34101,4.4],[-8.85477,-12.32893,4.4],[-8.81066,-12.38642,4.4],[-8.8,-12.44,4.4],[-8.8012,-12.42173,4.4],[-8.80477,-12.40377,4.4],[-8.81876,-12.37,4.4],[-8.82893,-12.35477,4.4],[-13.8,-4.85,4.4],[-14.50187,-0.42864,4.4],[-14.56274,-0.34485,4.4],[-14.58806,-0.29963,4.4],[-14.60976,-0.25257,4.4],[-14.53395,-0.38794,4.4],[-14.6277,-0.20395,4.4],[-14.65187,-0.10325,4.4],[-14.64176,-0.15407,4.4],[-14.65797,-0.05178,4.4],[-14.66,0.0,4.4],[-14.65797,0.05178,4.4],[-14.65187,0.10325,4.4],[-14.64176,0.15407,4.4],[-14.6277,0.20395,4.4],[-14.60976,0.25257,4.4],[-14.58806,0.29963,4.4],[-14.56274,0.34485,4.4],[-14.34485,-0.56274,4.4],[-14.29963,-0.58806,4.4],[-14.25257,-0.60976,4.4],[-14.46669,-0.46669,4.4],[-14.42864,-0.50187,4.4],[-14.38794,-0.53395,4.4],[-14.20395,-0.6277,4.4],[-14.15407,-0.64176,4.4],[-14.10325,-0.65187,4.4],[-14.05178,-0.65797,4.4],[-14.53395,0.38794,4.4],[-14.50187,0.42864,4.4],[-14.46669,0.46669,4.4],[-14.42864,0.50187,4.4],[-14.38794,0.53395,4.4],[-14.34485,0.56274,4.4],[-14.29963,0.58806,4.4],[-14.25257,0.60976,4.4],[-14.20395,0.6277,4.4],[-14.15407,0.64176,4.4],[-14.10325,0.65187,4.4],[-14.05178,0.65797,4.4],[-14.0,-0.66,4.4],[-13.94822,-0.65797,4.4],[-13.89675,-0.65187,4.4],[-13.84593,-0.64176,4.4],[-13.79605,-0.6277,4.4],[-13.74743,-0.60976,4.4],[-13.70037,-0.58806,4.4],[-13.65515,-0.56274,4.4],[-13.61206,-0.53395,4.4],[-13.57136,-0.50187,4.4],[-13.53331,-0.46669,4.4],[-13.49813,-0.42864,4.4],[-13.46605,-0.38794,4.4],[-13.43726,-0.34485,4.4],[-13.41194,-0.29963,4.4],[-13.39024,-0.25257,4.4],[-13.3723,-0.20395,4.4],[-13.35824,-0.15407,4.4],[-13.34813,-0.10325,4.4],[-13.34203,-0.05178,4.4],[-13.34,0.0,4.4],[-13.34203,0.05178,4.4],[-13.39024,0.25257,4.4],[-13.43726,0.34485,4.4],[-13.41194,0.29963,4.4],[-13.34813,0.10325,4.4],[-13.35824,0.15407,4.4],[-13.3723,0.20395,4.4],[-14.0,0.66,4.4],[-13.94822,0.65797,4.4],[-13.89675,0.65187,4.4],[-13.84593,0.64176,4.4],[-13.79605,0.6277,4.4],[-13.70037,0.58806,4.4],[-13.74743,0.60976,4.4],[-13.65515,0.56274,4.4],[-13.57136,0.50187,4.4],[-13.53331,0.46669,4.4],[-13.61206,0.53395,4.4],[-13.49813,0.42864,4.4],[-13.46605,0.38794,4.4],[-7.34,-15.5,4.4],[-7.32173,-15.4988,4.4],[-7.30377,-15.49523,4.4],[-7.28642,-15.48934,4.4],[-7.27,-15.48124,4.4],[-7.25477,-15.47107,4.4],[-7.241,-15.45899,4.4],[-7.22893,-15.44523,4.4],[-7.21876,-15.43,4.4],[-7.21066,-15.41358,4.4],[-7.20477,-15.39623,4.4],[-7.2012,-15.37827,4.4],[-7.2,-15.36,4.4],[-7.21066,-13.98642,4.4],[-7.2,-14.04,4.4],[-7.2012,-14.02173,4.4],[-7.20477,-14.00377,4.4],[-7.34,-13.9,4.4],[-7.30377,-13.90477,4.4],[-7.32173,-13.9012,4.4],[-7.27,-13.91876,4.4],[-7.28642,-13.91066,4.4],[-7.241,-13.941,4.4],[-7.25477,-13.92893,4.4],[-7.21876,-13.97,4.4],[-7.22893,-13.95477,4.4],[-7.18124,-13.83,4.4],[-7.14523,-13.87107,4.4],[-7.17107,-13.84523,4.4],[-7.159,-13.85899,4.4],[-7.13,-13.88124,4.4],[-7.11358,-13.88934,4.4],[-7.19523,-13.79624,4.4],[-7.18934,-13.81358,4.4],[-7.2,-13.76,4.4],[-7.1988,-13.77827,4.4],[-7.07827,-13.8988,4.4],[-7.06,-13.9,4.4],[-7.09623,-13.89523,4.4],[-7.2,-12.44,4.4],[-7.1988,-12.42173,4.4],[-7.18934,-12.38642,4.4],[-7.19523,-12.40377,4.4],[-7.18124,-12.37,4.4],[-7.159,-12.34101,4.4],[-7.17107,-12.35477,4.4],[-7.14523,-12.32893,4.4],[-7.11358,-12.31066,4.4],[-7.13,-12.31876,4.4],[-7.09623,-12.30477,4.4],[-7.06,-12.3,4.4],[-7.07827,-12.3012,4.4],[-5.58124,-15.43,4.4],[-5.59523,-15.39623,4.4],[-5.58934,-15.41358,4.4],[-5.6,-15.36,4.4],[-5.5988,-15.37827,4.4],[-5.54523,-15.47107,4.4],[-5.57107,-15.44523,4.4],[-5.55899,-15.45899,4.4],[-5.53,-15.48124,4.4],[-5.51358,-15.48934,4.4],[-5.49623,-15.49523,4.4],[-5.47827,-15.4988,4.4],[-5.46,-15.5,4.4],[-5.74,-13.9,4.4],[-5.72173,-13.8988,4.4],[-5.70377,-13.89523,4.4],[-5.68642,-13.88934,4.4],[-5.67,-13.88124,4.4],[-5.65477,-13.87107,4.4],[-5.64101,-13.85899,4.4],[-5.6,-14.04,4.4],[-5.5988,-14.02173,4.4],[-5.58934,-13.98642,4.4],[-5.59523,-14.00377,4.4],[-5.58124,-13.97,4.4],[-5.62893,-13.84523,4.4],[-5.61876,-13.83,4.4],[-5.55899,-13.941,4.4],[-5.57107,-13.95477,4.4],[-5.54523,-13.92893,4.4],[-5.53,-13.91876,4.4],[-5.61066,-13.81358,4.4],[-5.60477,-13.79624,4.4],[-5.6012,-13.77827,4.4],[-5.6,-13.76,4.4],[-5.49623,-13.90477,4.4],[-5.51358,-13.91066,4.4],[-5.46,-13.9,4.4],[-5.47827,-13.9012,4.4],[-5.74,-12.3,4.4],[-5.70377,-12.30477,4.4],[-5.72173,-12.3012,4.4],[-5.67,-12.31876,4.4],[-5.68642,-12.31066,4.4],[-5.64101,-12.34101,4.4],[-5.65477,-12.32893,4.4],[-5.61066,-12.38642,4.4],[-5.6,-12.44,4.4],[-5.6012,-12.42173,4.4],[-5.60477,-12.40377,4.4],[-5.61876,-12.37,4.4],[-5.62893,-12.35477,4.4],[-4.28504,-6.6576,4.4],[-4.18781,-6.83122,4.4],[-4.25441,-6.73153,4.4],[-4.23485,-6.76647,4.4],[-4.27118,-6.69517,4.4],[-4.2126,-6.79977,4.4],[-4.29591,-6.61906,4.4],[-4.30372,-6.57978,4.4],[-4.30843,-6.54001,4.4],[-4.31,-6.5,4.4],[-4.30843,-6.45999,4.4],[-4.30372,-6.42022,4.4],[-4.29591,-6.38094,4.4],[-4.28504,-6.3424,4.4],[-4.27118,-6.30483,4.4],[-4.25441,-6.26847,4.4],[-4.23485,-6.23353,4.4],[-4.2126,-6.20023,4.4],[-4.18781,-6.16878,4.4],[-4.14,-15.5,4.4],[-4.12173,-15.4988,4.4],[-4.10377,-15.49523,4.4],[-4.08642,-15.48934,4.4],[-4.07,-15.48124,4.4],[-4.05477,-15.47107,4.4],[-4.04101,-15.45899,4.4],[-4.02893,-15.44523,4.4],[-4.01876,-15.43,4.4],[-4.01066,-15.41358,4.4],[-4.00477,-15.39623,4.4],[-4.0012,-15.37827,4.4],[-4.0,-15.36,4.4],[-4.01066,-13.98642,4.4],[-4.0,-14.04,4.4],[-4.0012,-14.02173,4.4],[-4.00477,-14.00377,4.4],[-4.14,-13.9,4.4],[-4.10377,-13.90477,4.4],[-4.12173,-13.9012,4.4],[-4.07,-13.91876,4.4],[-4.08642,-13.91066,4.4],[-4.04101,-13.941,4.4],[-4.05477,-13.92893,4.4],[-4.01876,-13.97,4.4],[-4.02893,-13.95477,4.4],[-3.98124,-13.83,4.4],[-3.97107,-13.84523,4.4],[-3.95899,-13.85899,4.4],[-3.94523,-13.87107,4.4],[-3.93,-13.88124,4.4],[-3.99523,-13.79624,4.4],[-3.98934,-13.81358,4.4],[-4.0,-13.76,4.4],[-3.9988,-13.77827,4.4],[-3.87827,-13.8988,4.4],[-3.86,-13.9,4.4],[-3.91358,-13.88934,4.4],[-3.89623,-13.89523,4.4],[-2.54,-13.9,4.4],[-2.52173,-13.8988,4.4],[-2.50377,-13.89523,4.4],[-2.48642,-13.88934,4.4],[-2.47,-13.88124,4.4],[-2.45477,-13.87107,4.4],[-2.441,-13.85899,4.4],[-2.42893,-13.84523,4.4],[-2.41876,-13.83,4.4],[-2.41066,-13.81358,4.4],[-2.40477,-13.79624,4.4],[-2.4012,-13.77827,4.4],[-2.4,-13.76,4.4],[-4.0,-12.44,4.4],[-3.9988,-12.42173,4.4],[-3.98934,-12.38642,4.4],[-3.99523,-12.40377,4.4],[-3.98124,-12.37,4.4],[-3.95899,-12.34101,4.4],[-3.97107,-12.35477,4.4],[-3.93,-12.31876,4.4],[-3.94523,-12.32893,4.4],[-3.89623,-12.30477,4.4],[-3.91358,-12.31066,4.4],[-3.86,-12.3,4.4],[-3.87827,-12.3012,4.4],[-2.54,-12.3,4.4],[-2.50377,-12.30477,4.4],[-2.52173,-12.3012,4.4],[-2.47,-12.31876,4.4],[-2.48642,-12.31066,4.4],[-2.441,-12.34101,4.4],[-2.45477,-12.32893,4.4],[-2.41066,-12.38642,4.4],[-2.4,-12.44,4.4],[-2.4012,-12.42173,4.4],[-2.40477,-12.40377,4.4],[-2.41876,-12.37,4.4],[-2.42893,-12.35477,4.4],[-4.03154,-6.95441,4.4],[-3.99517,-6.97118,4.4],[-4.13122,-6.88781,4.4],[-4.09977,-6.9126,4.4],[-4.16062,-6.86062,4.4],[-4.06647,-6.93485,4.4],[-4.16062,-6.13938,4.4],[-4.13122,-6.11219,4.4],[-4.09977,-6.0874,4.4],[-4.06647,-6.06515,4.4],[-4.03154,-6.04559,4.4],[-3.99517,-6.02882,4.4],[-3.9576,-6.01496,4.4],[-3.91906,-6.00409,4.4],[-3.87978,-5.99628,4.4],[-3.84001,-5.99157,4.4],[-3.8,-5.99,4.4],[-3.75999,-5.99157,4.4],[-3.72022,-5.99628,4.4],[-3.68094,-6.00409,4.4],[-3.6424,-6.01496,4.4],[-3.60483,-6.02882,4.4],[-1.39517,-7.97118,4.4],[-1.3576,-7.98504,4.4],[-1.31906,-7.99591,4.4],[-1.27978,-8.00372,4.4],[-1.24001,-8.00843,4.4],[-1.2,-8.01,4.4],[-1.15999,-8.00843,4.4],[-1.12022,-8.00372,4.4],[-1.08094,-7.99591,4.4],[-1.0424,-7.98504,4.4],[-1.00483,-7.97118,4.4],[-0.96846,-7.95441,4.4],[-0.93353,-7.93485,4.4],[-0.90023,-7.9126,4.4],[-0.86878,-7.88781,4.4],[-0.83938,-7.86062,4.4],[-0.81219,-7.83122,4.4],[-0.7874,-7.79977,4.4],[-0.76515,-7.76647,4.4],[-0.74559,-7.73153,4.4],[-0.72882,-7.69517,4.4],[-0.96846,-7.04559,4.4],[-1.00483,-7.02882,4.4],[-0.72882,-7.30483,4.4],[-0.74559,-7.26847,4.4],[-0.86878,-7.11219,4.4],[-0.93353,-7.06515,4.4],[-0.90023,-7.0874,4.4],[-0.7874,-7.20023,4.4],[-0.81219,-7.16878,4.4],[-0.83938,-7.13938,4.4],[-0.76515,-7.23353,4.4],[-0.71496,-7.6576,4.4],[-0.70409,-7.61906,4.4],[-0.69628,-7.57978,4.4],[-0.69157,-7.54001,4.4],[-0.69,-7.5,4.4],[-0.69157,-7.45999,4.4],[-0.69628,-7.42022,4.4],[-0.70409,-7.38094,4.4],[-0.71496,-7.3424,4.4],[-4.28504,-6.6576,4.8],[-4.18781,-6.83122,4.8],[-4.25441,-6.73153,4.8],[-4.23485,-6.76647,4.8],[-4.27118,-6.69517,4.8],[-4.2126,-6.79977,4.8],[-4.29591,-6.61906,4.8],[-4.30372,-6.57978,4.8],[-4.30843,-6.54001,4.8],[-4.31,-6.5,4.8],[-4.30843,-6.45999,4.8],[-4.30372,-6.42022,4.8],[-4.29591,-6.38094,4.8],[-4.28504,-6.3424,4.8],[-4.27118,-6.30483,4.8],[-4.25441,-6.26847,4.8],[-4.23485,-6.23353,4.8],[-4.2126,-6.20023,4.8],[-4.18781,-6.16878,4.8],[-4.03154,-6.95441,4.8],[-3.99517,-6.97118,4.8],[-4.13122,-6.88781,4.8],[-4.09977,-6.9126,4.8],[-4.16062,-6.86062,4.8],[-4.06647,-6.93485,4.8],[-4.16062,-6.13938,4.8],[-4.13122,-6.11219,4.8],[-4.09977,-6.0874,4.8],[-4.06647,-6.06515,4.8],[-4.03154,-6.04559,4.8],[-3.99517,-6.02882,4.8],[-3.9576,-6.01496,4.8],[-3.91906,-6.00409,4.8],[-3.87978,-5.99628,4.8],[-3.84001,-5.99157,4.8],[-3.8,-5.99,4.8],[-3.75999,-5.99157,4.8],[-3.72022,-5.99628,4.8],[-3.68094,-6.00409,4.8],[-3.6424,-6.01496,4.8],[-3.60483,-6.02882,4.8],[-1.39517,-7.97118,4.8],[-1.3576,-7.98504,4.8],[-1.31906,-7.99591,4.8],[-1.27978,-8.00372,4.8],[-1.24001,-8.00843,4.8],[-1.2,-8.01,4.8],[-1.15999,-8.00843,4.8],[-1.12022,-8.00372,4.8],[-1.08094,-7.99591,4.8],[-1.0424,-7.98504,4.8],[-1.00483,-7.97118,4.8],[-0.96846,-7.95441,4.8],[-0.93353,-7.93485,4.8],[-0.90023,-7.9126,4.8],[-0.86878,-7.88781,4.8],[-0.83938,-7.86062,4.8],[-0.81219,-7.83122,4.8],[-0.7874,-7.79977,4.8],[-0.76515,-7.76647,4.8],[-0.74559,-7.73153,4.8],[-0.72882,-7.69517,4.8],[-0.96846,-7.04559,4.8],[-1.00483,-7.02882,4.8],[-0.72882,-7.30483,4.8],[-0.74559,-7.26847,4.8],[-0.86878,-7.11219,4.8],[-0.93353,-7.06515,4.8],[-0.90023,-7.0874,4.8],[-0.7874,-7.20023,4.8],[-0.81219,-7.16878,4.8],[-0.83938,-7.13938,4.8],[-0.76515,-7.23353,4.8],[-0.71496,-7.6576,4.8],[-0.70409,-7.61906,4.8],[-0.69628,-7.57978,4.8],[-0.69157,-7.54001,4.8],[-0.69,-7.5,4.8],[-0.69157,-7.45999,4.8],[-0.69628,-7.42022,4.8],[-0.70409,-7.38094,4.8],[-0.71496,-7.3424,4.8],[-4.17631,-2.89481,4.4],[-4.17728,-2.8591,4.4],[-3.88065,-4.0831,4.4],[-3.82683,-4.07511,4.4],[-3.98255,-3.85816,4.4],[-3.99404,-3.82657,4.4],[-4.12176,-3.36935,4.4],[-4.12858,-3.33393,4.4],[-3.09017,-3.9876,4.4],[-2.33445,-3.91897,4.4],[-4.15421,-2.43462,4.4],[-4.15005,-2.4024,4.4],[-4.06537,-1.9891,4.4],[-4.05826,-1.96281,4.4],[-3.92116,-1.55722,4.4],[-3.91342,-1.5375,4.4],[-3.73307,-1.13615,4.4],[-3.72637,-1.12251,4.4],[-1.56434,-3.86964,4.4],[-1.52646,-3.8682,4.4],[-1.45939,-3.67845,4.4],[-1.45391,-3.66543,4.4],[-1.34728,-3.44885,4.4],[-1.34167,-3.43872,4.4],[-1.21281,-3.23045,4.4],[-1.20782,-3.22303,4.4],[-1.0609,-3.02095,4.4],[-1.05699,-3.01587,4.4],[-0.89357,-2.81477,4.4],[-0.7218,-2.61734,4.4],[-0.5458,-2.42125,4.4],[-0.36916,-2.22372,4.4],[-3.51197,-0.72194,4.4],[-3.50721,-0.71349,4.4],[-3.2655,-0.30621,4.4],[-3.01047,0.10335,4.4],[-2.75012,0.52066,4.4],[-2.4945,0.94759,4.4],[-2.25247,1.3875,4.4],[-2.03268,1.84377,4.4],[-1.84356,2.31985,4.4],[-1.69338,2.81941,4.4],[-1.59035,3.34649,4.4],[-1.54283,3.90557,4.4],[-4.17631,-2.89481,4.8],[-4.17728,-2.8591,4.8],[-3.88065,-4.0831,4.8],[-3.82683,-4.07511,4.8],[-3.98255,-3.85816,4.8],[-3.99404,-3.82657,4.8],[-4.12176,-3.36935,4.8],[-4.12858,-3.33393,4.8],[-3.09017,-3.9876,4.8],[-2.33445,-3.91897,4.8],[-4.15421,-2.43462,4.8],[-4.15005,-2.4024,4.8],[-4.06537,-1.9891,4.8],[-4.05826,-1.96281,4.8],[-3.92116,-1.55722,4.8],[-3.91342,-1.5375,4.8],[-3.73307,-1.13615,4.8],[-3.72637,-1.12251,4.8],[-1.56434,-3.86964,4.8],[-1.52646,-3.8682,4.8],[-1.45939,-3.67845,4.8],[-1.45391,-3.66543,4.8],[-1.34728,-3.44885,4.8],[-1.34167,-3.43872,4.8],[-1.21281,-3.23045,4.8],[-1.20782,-3.22303,4.8],[-1.0609,-3.02095,4.8],[-1.05699,-3.01587,4.8],[-0.89357,-2.81477,4.8],[-0.7218,-2.61734,4.8],[-0.5458,-2.42125,4.8],[-0.36916,-2.22372,4.8],[-3.51197,-0.72194,4.8],[-3.50721,-0.71349,4.8],[-3.2655,-0.30621,4.8],[-3.01047,0.10335,4.8],[-2.75012,0.52066,4.8],[-2.4945,0.94759,4.8],[-2.25247,1.3875,4.8],[-2.03268,1.84377,4.8],[-1.84356,2.31985,4.8],[-1.69338,2.81941,4.8],[-1.59035,3.34649,4.8],[-1.54283,3.90557,4.8],[-14.0446,5.9554,4.0],[-15.52,6.6,4.0],[-14.0446,7.2446,4.0],[-13.4,4.48,4.0],[-12.7554,5.9554,4.0],[-13.4,8.72,4.0],[-12.7554,7.2446,4.0],[-13.58934,12.38642,4.0],[-13.58124,12.37,4.0],[-13.5988,12.42173,4.0],[-13.59523,12.40377,4.0],[-13.559,12.34101,4.0],[-13.54523,12.32893,4.0],[-13.51358,12.31066,4.0],[-13.53,12.31876,4.0],[-13.57107,12.35477,4.0],[-13.6,12.44,4.0],[-13.49623,12.30477,4.0],[-13.47827,12.3012,4.0],[-13.46,12.3,4.0],[-13.6,13.76,4.0],[-13.59523,13.79624,4.0],[-13.5988,13.77827,4.0],[-12.14,12.3,4.0],[-12.12173,12.3012,4.0],[-12.10377,12.30477,4.0],[-12.08642,12.31066,4.0],[-12.07,12.31876,4.0],[-12.05477,12.32893,4.0],[-12.04101,12.34101,4.0],[-11.28,6.6,4.0],[-12.02893,12.35477,4.0],[-12.01876,12.37,4.0],[-12.01066,12.38642,4.0],[-12.00477,12.40377,4.0],[-12.0012,12.42173,4.0],[-12.0,12.44,4.0],[-12.00477,13.79624,4.0],[-12.0,13.76,4.0],[-12.0012,13.77827,4.0],[-10.38934,12.38642,4.0],[-10.38124,12.37,4.0],[-10.3988,12.42173,4.0],[-10.39523,12.40377,4.0],[-10.35899,12.34101,4.0],[-10.34523,12.32893,4.0],[-10.31358,12.31066,4.0],[-10.33,12.31876,4.0],[-10.37107,12.35477,4.0],[-10.4,12.44,4.0],[-10.29624,12.30477,4.0],[-10.27827,12.3012,4.0],[-10.26,12.3,4.0],[-10.4,13.76,4.0],[-10.39523,13.79624,4.0],[-10.3988,13.77827,4.0],[-8.94,12.3,4.0],[-8.92173,12.3012,4.0],[-8.90377,12.30477,4.0],[-8.88642,12.31066,4.0],[-8.87,12.31876,4.0],[-8.85477,12.32893,4.0],[-8.84101,12.34101,4.0],[-8.82893,12.35477,4.0],[-8.81876,12.37,4.0],[-8.81066,12.38642,4.0],[-8.80477,12.40377,4.0],[-8.8012,12.42173,4.0],[-8.8,12.44,4.0],[-8.8,13.76,4.0],[-8.8012,13.77827,4.0],[-8.80477,13.79624,4.0],[-15.59179,18.52465,4.0],[-15.30729,18.06038,4.0],[-15.13861,17.84641,4.0],[-15.45866,18.28693,4.0],[-14.75358,17.46139,4.0],[-14.53961,17.29271,4.0],[-14.31307,17.14134,4.0],[-14.07535,17.00821,4.0],[-14.95366,17.64634,4.0],[-14.17289,18.67122,4.0],[-14.05563,18.54436,4.0],[-13.58124,13.83,4.0],[-13.58934,13.81358,4.0],[-13.54523,13.87107,4.0],[-13.559,13.85899,4.0],[-13.57107,13.84523,4.0],[-13.51358,13.88934,4.0],[-13.53,13.88124,4.0],[-13.49623,13.89523,4.0],[-13.46,13.9,4.0],[-13.47827,13.8988,4.0],[-12.14,13.9,4.0],[-12.10377,13.89523,4.0],[-12.12173,13.8988,4.0],[-12.04101,13.85899,4.0],[-12.05477,13.87107,4.0],[-12.07,13.88124,4.0],[-12.08642,13.88934,4.0],[-13.57229,16.79983,4.0],[-13.82791,16.89414,4.0],[-13.31006,16.72588,4.0],[-13.04283,16.67272,4.0],[-13.79313,18.32016,4.0],[-13.92879,18.42711,4.0],[-13.6495,18.22419,4.0],[-13.3419,18.06746,4.0],[-13.17984,18.00768,4.0],[-13.49878,18.13979,4.0],[-12.77225,16.6407,4.0],[-12.5,16.63,4.0],[-12.22775,16.6407,4.0],[-13.01358,17.96079,4.0],[-12.84416,17.92709,4.0],[-12.67261,17.90678,4.0],[-12.5,17.9,4.0],[-12.32739,17.90678,4.0],[-12.15584,17.92709,4.0],[-15.87412,19.28994,4.0],[-15.80017,19.02771,4.0],[-15.70586,18.77209,4.0],[-15.92728,19.55717,4.0],[-15.9593,19.82775,4.0],[-15.97,20.1,4.0],[-15.9593,20.37225,4.0],[-15.92728,20.64283,4.0],[-15.87412,20.91006,4.0],[-14.53253,19.2581,4.0],[-14.63921,19.58642,4.0],[-14.59232,19.42016,4.0],[-14.67291,19.75584,4.0],[-14.37581,18.9505,4.0],[-14.27984,18.80687,4.0],[-14.46021,19.10122,4.0],[-14.69322,19.92739,4.0],[-14.7,20.1,4.0],[-14.69322,20.27261,4.0],[-14.67291,20.44416,4.0],[-14.63921,20.61358,4.0],[-14.59232,20.77984,4.0],[-14.53253,20.9419,4.0],[-14.46021,21.09878,4.0],[-15.80017,21.17229,4.0],[-15.70586,21.42791,4.0],[-15.59179,21.67535,4.0],[-15.45866,21.91307,4.0],[-15.30729,22.13961,4.0],[-15.13861,22.35358,4.0],[-14.37581,21.2495,4.0],[-14.27984,21.39313,4.0],[-14.17289,21.52879,4.0],[-14.05563,21.65564,4.0],[-14.95366,22.55366,4.0],[-14.75358,22.73861,4.0],[-14.53961,22.90729,4.0],[-14.31307,23.05866,4.0],[-14.07535,23.19179,4.0],[-13.92879,21.77289,4.0],[-13.79313,21.87984,4.0],[-13.6495,21.97581,4.0],[-13.49878,22.06021,4.0],[-13.3419,22.13253,4.0],[-13.17984,22.19232,4.0],[-13.82791,23.30586,4.0],[-13.57229,23.40017,4.0],[-13.31006,23.47412,4.0],[-13.04283,23.52728,4.0],[-13.01358,22.23921,4.0],[-12.84416,22.27291,4.0],[-12.67261,22.29322,4.0],[-12.5,22.3,4.0],[-12.32739,22.29322,4.0],[-12.15584,22.27291,4.0],[-12.77225,23.5593,4.0],[-12.5,23.57,4.0],[-12.22775,23.5593,4.0],[-12.01066,13.81358,4.0],[-12.01876,13.83,4.0],[-12.02893,13.84523,4.0],[-11.97107,13.95477,4.0],[-11.95899,13.941,4.0],[-11.94523,13.92893,4.0],[-11.91358,13.91066,4.0],[-11.93,13.91876,4.0],[-11.98934,13.98642,4.0],[-11.98124,13.97,4.0],[-11.9988,14.02173,4.0],[-11.99523,14.00377,4.0],[-12.0,14.04,4.0],[-11.89623,13.90477,4.0],[-11.87827,13.9012,4.0],[-11.86,13.9,4.0],[-12.0,15.36,4.0],[-11.99523,15.39623,4.0],[-11.9988,15.37827,4.0],[-11.98124,15.43,4.0],[-11.98934,15.41358,4.0],[-11.94523,15.47107,4.0],[-11.95899,15.45899,4.0],[-11.97107,15.44523,4.0],[-11.93,15.48124,4.0],[-11.91358,15.48934,4.0],[-11.89623,15.49523,4.0],[-11.86,15.5,4.0],[-11.87827,15.4988,4.0],[-10.54,13.9,4.0],[-10.52173,13.9012,4.0],[-10.50377,13.90477,4.0],[-10.48642,13.91066,4.0],[-10.47,13.91876,4.0],[-10.45477,13.92893,4.0],[-10.441,13.941,4.0],[-10.38124,13.83,4.0],[-10.38934,13.81358,4.0],[-10.42893,13.95477,4.0],[-10.34523,13.87107,4.0],[-10.35899,13.85899,4.0],[-10.37107,13.84523,4.0],[-10.31358,13.88934,4.0],[-10.33,13.88124,4.0],[-10.41876,13.97,4.0],[-10.41066,13.98642,4.0],[-10.40477,14.00377,4.0],[-10.4012,14.02173,4.0],[-10.4,14.04,4.0],[-10.29624,13.89523,4.0],[-10.26,13.9,4.0],[-10.27827,13.8988,4.0],[-10.47,15.48124,4.0],[-10.441,15.45899,4.0],[-10.45477,15.47107,4.0],[-10.54,15.5,4.0],[-10.50377,15.49523,4.0],[-10.52173,15.4988,4.0],[-10.48642,15.48934,4.0],[-10.40477,15.39623,4.0],[-10.4,15.36,4.0],[-10.4012,15.37827,4.0],[-10.41066,15.41358,4.0],[-10.41876,15.43,4.0],[-10.42893,15.44523,4.0],[-11.95717,16.67272,4.0],[-11.68994,16.72588,4.0],[-11.42771,16.79983,4.0],[-11.17209,16.89414,4.0],[-11.98642,17.96079,4.0],[-11.82016,18.00768,4.0],[-11.6581,18.06746,4.0],[-11.50122,18.13979,4.0],[-11.3505,18.22419,4.0],[-11.20687,18.32016,4.0],[-11.07121,18.42711,4.0],[-10.92465,17.00821,4.0],[-10.68693,17.14134,4.0],[-10.46039,17.29271,4.0],[-10.24642,17.46139,4.0],[-10.94437,18.54436,4.0],[-10.82711,18.67122,4.0],[-8.94,13.9,4.0],[-8.90377,13.89523,4.0],[-8.92173,13.8988,4.0],[-8.84101,13.85899,4.0],[-8.85477,13.87107,4.0],[-8.87,13.88124,4.0],[-8.88642,13.88934,4.0],[-8.81066,13.81358,4.0],[-8.81876,13.83,4.0],[-8.82893,13.84523,4.0],[-8.77107,13.95477,4.0],[-8.759,13.941,4.0],[-8.74523,13.92893,4.0],[-8.71358,13.91066,4.0],[-8.73,13.91876,4.0],[-8.78934,13.98642,4.0],[-8.78124,13.97,4.0],[-8.7988,14.02173,4.0],[-8.79523,14.00377,4.0],[-8.8,14.04,4.0],[-8.69623,13.90477,4.0],[-8.67827,13.9012,4.0],[-8.66,13.9,4.0],[-8.8,15.36,4.0],[-8.79523,15.39623,4.0],[-8.7988,15.37827,4.0],[-8.78124,15.43,4.0],[-8.78934,15.41358,4.0],[-8.74523,15.47107,4.0],[-8.759,15.45899,4.0],[-8.77107,15.44523,4.0],[-8.73,15.48124,4.0],[-8.71358,15.48934,4.0],[-8.69623,15.49523,4.0],[-8.66,15.5,4.0],[-8.67827,15.4988,4.0],[-10.04634,17.64634,4.0],[-9.86139,17.84641,4.0],[-9.69271,18.06038,4.0],[-9.54134,18.28693,4.0],[-9.40821,18.52465,4.0],[-10.72016,18.80687,4.0],[-10.62419,18.9505,4.0],[-10.53979,19.10122,4.0],[-10.46747,19.2581,4.0],[-10.40768,19.42016,4.0],[-10.36079,19.58642,4.0],[-10.32709,19.75584,4.0],[-10.32709,20.44416,4.0],[-10.30678,19.92739,4.0],[-10.3,20.1,4.0],[-10.30678,20.27261,4.0],[-10.36079,20.61358,4.0],[-10.40768,20.77984,4.0],[-10.46747,20.9419,4.0],[-10.53979,21.09878,4.0],[-11.98642,22.23921,4.0],[-11.82016,22.19232,4.0],[-11.6581,22.13253,4.0],[-11.3505,21.97581,4.0],[-11.50122,22.06021,4.0],[-11.20687,21.87984,4.0],[-11.07121,21.77289,4.0],[-11.95717,23.52728,4.0],[-11.68994,23.47412,4.0],[-11.42771,23.40017,4.0],[-11.17209,23.30586,4.0],[-10.94437,21.65564,4.0],[-10.82711,21.52879,4.0],[-10.72016,21.39313,4.0],[-10.62419,21.2495,4.0],[-10.92465,23.19179,4.0],[-10.68693,23.05866,4.0],[-10.46039,22.90729,4.0],[-10.24642,22.73861,4.0],[-9.29414,18.77209,4.0],[-9.19983,19.02771,4.0],[-9.12588,19.28994,4.0],[-9.12588,20.91006,4.0],[-9.07272,19.55717,4.0],[-9.0407,19.82775,4.0],[-9.03,20.1,4.0],[-9.0407,20.37225,4.0],[-9.07272,20.64283,4.0],[-9.69271,22.13961,4.0],[-9.40821,21.67535,4.0],[-9.29414,21.42791,4.0],[-9.19983,21.17229,4.0],[-9.54134,21.91307,4.0],[-10.04634,22.55366,4.0],[-9.86139,22.35358,4.0],[-7.18934,12.38642,4.0],[-7.18124,12.37,4.0],[-7.1988,12.42173,4.0],[-7.19523,12.40377,4.0],[-7.159,12.34101,4.0],[-7.14523,12.32893,4.0],[-7.11358,12.31066,4.0],[-7.13,12.31876,4.0],[-7.17107,12.35477,4.0],[-7.2,12.44,4.0],[-7.2,13.76,4.0],[-7.19523,13.79624,4.0],[-7.1988,13.77827,4.0],[-7.09623,12.30477,4.0],[-7.07827,12.3012,4.0],[-7.06,12.3,4.0],[-5.74,12.3,4.0],[-5.72173,12.3012,4.0],[-5.70377,12.30477,4.0],[-5.68642,12.31066,4.0],[-5.67,12.31876,4.0],[-5.65477,12.32893,4.0],[-5.64101,12.34101,4.0],[-5.62893,12.35477,4.0],[-5.61876,12.37,4.0],[-5.61066,12.38642,4.0],[-5.60477,12.40377,4.0],[-5.6012,12.42173,4.0],[-5.6,12.44,4.0],[-5.6,13.76,4.0],[-5.6012,13.77827,4.0],[-5.60477,13.79624,4.0],[-3.98934,12.38642,4.0],[-3.98124,12.37,4.0],[-3.9988,12.42173,4.0],[-3.99523,12.40377,4.0],[-3.95899,12.34101,4.0],[-3.94523,12.32893,4.0],[-3.93,12.31876,4.0],[-3.97107,12.35477,4.0],[-4.0,12.44,4.0],[-3.91358,12.31066,4.0],[-3.89623,12.30477,4.0],[-3.87827,12.3012,4.0],[-3.86,12.3,4.0],[-4.0,13.76,4.0],[-3.99523,13.79624,4.0],[-3.9988,13.77827,4.0],[-2.54,12.3,4.0],[-2.52173,12.3012,4.0],[-2.50377,12.30477,4.0],[-2.48642,12.31066,4.0],[-2.47,12.31876,4.0],[-2.45477,12.32893,4.0],[-2.441,12.34101,4.0],[-2.42893,12.35477,4.0],[-2.41876,12.37,4.0],[-2.41066,12.38642,4.0],[-2.40477,12.40377,4.0],[-2.4012,12.42173,4.0],[-2.4,12.44,4.0],[-2.4,13.76,4.0],[-2.4012,13.77827,4.0],[-2.40477,13.79624,4.0],[-0.78934,12.38642,4.0],[-0.78124,12.37,4.0],[-0.7988,12.42173,4.0],[-0.79523,12.40377,4.0],[-0.75899,12.34101,4.0],[-0.74523,12.32893,4.0],[-0.73,12.31876,4.0],[-0.77107,12.35477,4.0],[-0.8,12.44,4.0],[-0.71358,12.31066,4.0],[-0.69623,12.30477,4.0],[-0.67827,12.3012,4.0],[-0.66,12.3,4.0],[-0.8,13.76,4.0],[-0.79523,13.79624,4.0],[-0.7988,13.77827,4.0],[-7.34,13.9,4.0],[-7.32173,13.9012,4.0],[-7.30377,13.90477,4.0],[-7.28642,13.91066,4.0],[-7.27,13.91876,4.0],[-7.25477,13.92893,4.0],[-7.241,13.941,4.0],[-7.18124,13.83,4.0],[-7.18934,13.81358,4.0],[-7.22893,13.95477,4.0],[-7.14523,13.87107,4.0],[-7.159,13.85899,4.0],[-7.17107,13.84523,4.0],[-7.11358,13.88934,4.0],[-7.13,13.88124,4.0],[-7.21876,13.97,4.0],[-7.21066,13.98642,4.0],[-7.20477,14.00377,4.0],[-7.2012,14.02173,4.0],[-7.2,14.04,4.0],[-7.27,15.48124,4.0],[-7.241,15.45899,4.0],[-7.25477,15.47107,4.0],[-7.34,15.5,4.0],[-7.30377,15.49523,4.0],[-7.32173,15.4988,4.0],[-7.28642,15.48934,4.0],[-7.2,15.36,4.0],[-7.2012,15.37827,4.0],[-7.20477,15.39623,4.0],[-7.21066,15.41358,4.0],[-7.21876,15.43,4.0],[-7.22893,15.44523,4.0],[-7.09623,13.89523,4.0],[-7.06,13.9,4.0],[-7.07827,13.8988,4.0],[-5.74,13.9,4.0],[-5.70377,13.89523,4.0],[-5.72173,13.8988,4.0],[-5.64101,13.85899,4.0],[-5.65477,13.87107,4.0],[-5.67,13.88124,4.0],[-5.68642,13.88934,4.0],[-5.61066,13.81358,4.0],[-5.61876,13.83,4.0],[-5.62893,13.84523,4.0],[-5.57107,13.95477,4.0],[-5.55899,13.941,4.0],[-5.54523,13.92893,4.0],[-5.53,13.91876,4.0],[-5.58934,13.98642,4.0],[-5.58124,13.97,4.0],[-5.5988,14.02173,4.0],[-5.59523,14.00377,4.0],[-5.6,14.04,4.0],[-5.51358,13.91066,4.0],[-5.49623,13.90477,4.0],[-5.47827,13.9012,4.0],[-5.46,13.9,4.0],[-5.6,15.36,4.0],[-5.59523,15.39623,4.0],[-5.5988,15.37827,4.0],[-5.58124,15.43,4.0],[-5.58934,15.41358,4.0],[-5.54523,15.47107,4.0],[-5.55899,15.45899,4.0],[-5.57107,15.44523,4.0],[-5.53,15.48124,4.0],[-5.49623,15.49523,4.0],[-5.51358,15.48934,4.0],[-5.46,15.5,4.0],[-5.47827,15.4988,4.0],[-4.14,13.9,4.0],[-4.12173,13.9012,4.0],[-4.10377,13.90477,4.0],[-4.08642,13.91066,4.0],[-4.07,13.91876,4.0],[-4.05477,13.92893,4.0],[-4.04101,13.941,4.0],[-3.98124,13.83,4.0],[-3.98934,13.81358,4.0],[-4.02893,13.95477,4.0],[-3.95899,13.85899,4.0],[-3.97107,13.84523,4.0],[-3.94523,13.87107,4.0],[-3.93,13.88124,4.0],[-4.01876,13.97,4.0],[-4.01066,13.98642,4.0],[-4.00477,14.00377,4.0],[-4.0012,14.02173,4.0],[-4.0,14.04,4.0],[-3.89623,13.89523,4.0],[-3.91358,13.88934,4.0],[-3.86,13.9,4.0],[-3.87827,13.8988,4.0],[-4.07,15.48124,4.0],[-4.04101,15.45899,4.0],[-4.05477,15.47107,4.0],[-4.14,15.5,4.0],[-4.10377,15.49523,4.0],[-4.12173,15.4988,4.0],[-4.08642,15.48934,4.0],[-4.0,15.36,4.0],[-4.0012,15.37827,4.0],[-4.00477,15.39623,4.0],[-4.01066,15.41358,4.0],[-4.01876,15.43,4.0],[-4.02893,15.44523,4.0],[-2.54,13.9,4.0],[-2.50377,13.89523,4.0],[-2.52173,13.8988,4.0],[-2.441,13.85899,4.0],[-2.45477,13.87107,4.0],[-2.47,13.88124,4.0],[-2.48642,13.88934,4.0],[-2.41066,13.81358,4.0],[-2.41876,13.83,4.0],[-2.42893,13.84523,4.0],[-2.37107,13.95477,4.0],[-2.35899,13.941,4.0],[-2.34523,13.92893,4.0],[-2.33,13.91876,4.0],[-2.38934,13.98642,4.0],[-2.38124,13.97,4.0],[-2.3988,14.02173,4.0],[-2.39523,14.00377,4.0],[-2.4,14.04,4.0],[-2.31358,13.91066,4.0],[-2.29623,13.90477,4.0],[-2.27827,13.9012,4.0],[-2.26,13.9,4.0],[-2.4,15.36,4.0],[-2.39523,15.39623,4.0],[-2.3988,15.37827,4.0],[-2.38124,15.43,4.0],[-2.38934,15.41358,4.0],[-2.35899,15.45899,4.0],[-2.37107,15.44523,4.0],[-2.33,15.48124,4.0],[-2.34523,15.47107,4.0],[-2.29623,15.49523,4.0],[-2.31358,15.48934,4.0],[-2.26,15.5,4.0],[-2.27827,15.4988,4.0],[-0.94,13.9,4.0],[-0.92173,13.9012,4.0],[-0.90377,13.90477,4.0],[-0.88642,13.91066,4.0],[-0.87,13.91876,4.0],[-0.85477,13.92893,4.0],[-0.84101,13.941,4.0],[-0.78124,13.83,4.0],[-0.78934,13.81358,4.0],[-0.82893,13.95477,4.0],[-0.75899,13.85899,4.0],[-0.77107,13.84523,4.0],[-0.74523,13.87107,4.0],[-0.73,13.88124,4.0],[-0.81876,13.97,4.0],[-0.81066,13.98642,4.0],[-0.80477,14.00377,4.0],[-0.8012,14.02173,4.0],[-0.8,14.04,4.0],[-0.69623,13.89523,4.0],[-0.71358,13.88934,4.0],[-0.66,13.9,4.0],[-0.67827,13.8988,4.0],[-0.84101,15.45899,4.0],[-0.85477,15.47107,4.0],[-0.87,15.48124,4.0],[-0.94,15.5,4.0],[-0.90377,15.49523,4.0],[-0.92173,15.4988,4.0],[-0.88642,15.48934,4.0],[-0.8,15.36,4.0],[-0.8012,15.37827,4.0],[-0.80477,15.39623,4.0],[-0.81066,15.41358,4.0],[-0.81876,15.43,4.0],[-0.82893,15.44523,4.0],[-14.0446,5.9554,4.4],[-15.52,6.6,4.4],[-14.0446,7.2446,4.4],[-13.4,4.48,4.4],[-12.7554,5.9554,4.4],[-13.4,8.72,4.4],[-12.7554,7.2446,4.4],[-13.58934,12.38642,4.4],[-13.58124,12.37,4.4],[-13.5988,12.42173,4.4],[-13.59523,12.40377,4.4],[-13.559,12.34101,4.4],[-13.54523,12.32893,4.4],[-13.51358,12.31066,4.4],[-13.53,12.31876,4.4],[-13.57107,12.35477,4.4],[-13.6,12.44,4.4],[-13.49623,12.30477,4.4],[-13.47827,12.3012,4.4],[-13.46,12.3,4.4],[-13.6,13.76,4.4],[-13.59523,13.79624,4.4],[-13.5988,13.77827,4.4],[-12.14,12.3,4.4],[-12.12173,12.3012,4.4],[-12.10377,12.30477,4.4],[-12.08642,12.31066,4.4],[-12.07,12.31876,4.4],[-12.05477,12.32893,4.4],[-12.04101,12.34101,4.4],[-11.28,6.6,4.4],[-12.02893,12.35477,4.4],[-12.01876,12.37,4.4],[-12.01066,12.38642,4.4],[-12.00477,12.40377,4.4],[-12.0012,12.42173,4.4],[-12.0,12.44,4.4],[-12.00477,13.79624,4.4],[-12.0,13.76,4.4],[-12.0012,13.77827,4.4],[-10.38934,12.38642,4.4],[-10.38124,12.37,4.4],[-10.3988,12.42173,4.4],[-10.39523,12.40377,4.4],[-10.35899,12.34101,4.4],[-10.34523,12.32893,4.4],[-10.31358,12.31066,4.4],[-10.33,12.31876,4.4],[-10.37107,12.35477,4.4],[-10.4,12.44,4.4],[-10.29624,12.30477,4.4],[-10.27827,12.3012,4.4],[-10.26,12.3,4.4],[-10.4,13.76,4.4],[-10.39523,13.79624,4.4],[-10.3988,13.77827,4.4],[-8.94,12.3,4.4],[-8.92173,12.3012,4.4],[-8.90377,12.30477,4.4],[-8.88642,12.31066,4.4],[-8.87,12.31876,4.4],[-8.85477,12.32893,4.4],[-8.84101,12.34101,4.4],[-8.82893,12.35477,4.4],[-8.81876,12.37,4.4],[-8.81066,12.38642,4.4],[-8.80477,12.40377,4.4],[-8.8012,12.42173,4.4],[-8.8,12.44,4.4],[-8.8,13.76,4.4],[-8.8012,13.77827,4.4],[-8.80477,13.79624,4.4],[-15.59179,18.52465,4.4],[-15.30729,18.06038,4.4],[-15.13861,17.84641,4.4],[-15.45866,18.28693,4.4],[-14.75358,17.46139,4.4],[-14.53961,17.29271,4.4],[-14.31307,17.14134,4.4],[-14.07535,17.00821,4.4],[-14.95366,17.64634,4.4],[-14.17289,18.67122,4.4],[-14.05563,18.54436,4.4],[-13.58124,13.83,4.4],[-13.58934,13.81358,4.4],[-13.54523,13.87107,4.4],[-13.559,13.85899,4.4],[-13.57107,13.84523,4.4],[-13.51358,13.88934,4.4],[-13.53,13.88124,4.4],[-13.49623,13.89523,4.4],[-13.46,13.9,4.4],[-13.47827,13.8988,4.4],[-12.14,13.9,4.4],[-12.10377,13.89523,4.4],[-12.12173,13.8988,4.4],[-12.04101,13.85899,4.4],[-12.05477,13.87107,4.4],[-12.07,13.88124,4.4],[-12.08642,13.88934,4.4],[-13.57229,16.79983,4.4],[-13.82791,16.89414,4.4],[-13.31006,16.72588,4.4],[-13.04283,16.67272,4.4],[-13.79313,18.32016,4.4],[-13.92879,18.42711,4.4],[-13.6495,18.22419,4.4],[-13.3419,18.06746,4.4],[-13.17984,18.00768,4.4],[-13.49878,18.13979,4.4],[-12.77225,16.6407,4.4],[-12.5,16.63,4.4],[-12.22775,16.6407,4.4],[-13.01358,17.96079,4.4],[-12.84416,17.92709,4.4],[-12.67261,17.90678,4.4],[-12.5,17.9,4.4],[-12.32739,17.90678,4.4],[-12.15584,17.92709,4.4],[-15.87412,19.28994,4.4],[-15.80017,19.02771,4.4],[-15.70586,18.77209,4.4],[-15.92728,19.55717,4.4],[-15.9593,19.82775,4.4],[-15.97,20.1,4.4],[-15.9593,20.37225,4.4],[-15.92728,20.64283,4.4],[-15.87412,20.91006,4.4],[-14.53253,19.2581,4.4],[-14.63921,19.58642,4.4],[-14.59232,19.42016,4.4],[-14.67291,19.75584,4.4],[-14.37581,18.9505,4.4],[-14.27984,18.80687,4.4],[-14.46021,19.10122,4.4],[-14.69322,19.92739,4.4],[-14.7,20.1,4.4],[-14.69322,20.27261,4.4],[-14.67291,20.44416,4.4],[-14.63921,20.61358,4.4],[-14.59232,20.77984,4.4],[-14.53253,20.9419,4.4],[-14.46021,21.09878,4.4],[-15.80017,21.17229,4.4],[-15.70586,21.42791,4.4],[-15.59179,21.67535,4.4],[-15.45866,21.91307,4.4],[-15.30729,22.13961,4.4],[-15.13861,22.35358,4.4],[-14.37581,21.2495,4.4],[-14.27984,21.39313,4.4],[-14.17289,21.52879,4.4],[-14.05563,21.65564,4.4],[-14.95366,22.55366,4.4],[-14.75358,22.73861,4.4],[-14.53961,22.90729,4.4],[-14.31307,23.05866,4.4],[-14.07535,23.19179,4.4],[-13.92879,21.77289,4.4],[-13.79313,21.87984,4.4],[-13.6495,21.97581,4.4],[-13.49878,22.06021,4.4],[-13.3419,22.13253,4.4],[-13.17984,22.19232,4.4],[-13.82791,23.30586,4.4],[-13.57229,23.40017,4.4],[-13.31006,23.47412,4.4],[-13.04283,23.52728,4.4],[-13.01358,22.23921,4.4],[-12.84416,22.27291,4.4],[-12.67261,22.29322,4.4],[-12.5,22.3,4.4],[-12.32739,22.29322,4.4],[-12.15584,22.27291,4.4],[-12.77225,23.5593,4.4],[-12.5,23.57,4.4],[-12.22775,23.5593,4.4],[-12.01066,13.81358,4.4],[-12.01876,13.83,4.4],[-12.02893,13.84523,4.4],[-11.97107,13.95477,4.4],[-11.95899,13.941,4.4],[-11.94523,13.92893,4.4],[-11.91358,13.91066,4.4],[-11.93,13.91876,4.4],[-11.98934,13.98642,4.4],[-11.98124,13.97,4.4],[-11.9988,14.02173,4.4],[-11.99523,14.00377,4.4],[-12.0,14.04,4.4],[-11.89623,13.90477,4.4],[-11.87827,13.9012,4.4],[-11.86,13.9,4.4],[-12.0,15.36,4.4],[-11.99523,15.39623,4.4],[-11.9988,15.37827,4.4],[-11.98124,15.43,4.4],[-11.98934,15.41358,4.4],[-11.94523,15.47107,4.4],[-11.95899,15.45899,4.4],[-11.97107,15.44523,4.4],[-11.93,15.48124,4.4],[-11.91358,15.48934,4.4],[-11.89623,15.49523,4.4],[-11.86,15.5,4.4],[-11.87827,15.4988,4.4],[-10.54,13.9,4.4],[-10.52173,13.9012,4.4],[-10.50377,13.90477,4.4],[-10.48642,13.91066,4.4],[-10.47,13.91876,4.4],[-10.45477,13.92893,4.4],[-10.441,13.941,4.4],[-10.38124,13.83,4.4],[-10.38934,13.81358,4.4],[-10.42893,13.95477,4.4],[-10.34523,13.87107,4.4],[-10.35899,13.85899,4.4],[-10.37107,13.84523,4.4],[-10.31358,13.88934,4.4],[-10.33,13.88124,4.4],[-10.41876,13.97,4.4],[-10.41066,13.98642,4.4],[-10.40477,14.00377,4.4],[-10.4012,14.02173,4.4],[-10.4,14.04,4.4],[-10.29624,13.89523,4.4],[-10.26,13.9,4.4],[-10.27827,13.8988,4.4],[-10.47,15.48124,4.4],[-10.441,15.45899,4.4],[-10.45477,15.47107,4.4],[-10.54,15.5,4.4],[-10.50377,15.49523,4.4],[-10.52173,15.4988,4.4],[-10.48642,15.48934,4.4],[-10.40477,15.39623,4.4],[-10.4,15.36,4.4],[-10.4012,15.37827,4.4],[-10.41066,15.41358,4.4],[-10.41876,15.43,4.4],[-10.42893,15.44523,4.4],[-11.95717,16.67272,4.4],[-11.68994,16.72588,4.4],[-11.42771,16.79983,4.4],[-11.17209,16.89414,4.4],[-11.98642,17.96079,4.4],[-11.82016,18.00768,4.4],[-11.6581,18.06746,4.4],[-11.50122,18.13979,4.4],[-11.3505,18.22419,4.4],[-11.20687,18.32016,4.4],[-11.07121,18.42711,4.4],[-10.92465,17.00821,4.4],[-10.68693,17.14134,4.4],[-10.46039,17.29271,4.4],[-10.24642,17.46139,4.4],[-10.94437,18.54436,4.4],[-10.82711,18.67122,4.4],[-8.94,13.9,4.4],[-8.90377,13.89523,4.4],[-8.92173,13.8988,4.4],[-8.84101,13.85899,4.4],[-8.85477,13.87107,4.4],[-8.87,13.88124,4.4],[-8.88642,13.88934,4.4],[-8.81066,13.81358,4.4],[-8.81876,13.83,4.4],[-8.82893,13.84523,4.4],[-8.77107,13.95477,4.4],[-8.759,13.941,4.4],[-8.74523,13.92893,4.4],[-8.71358,13.91066,4.4],[-8.73,13.91876,4.4],[-8.78934,13.98642,4.4],[-8.78124,13.97,4.4],[-8.7988,14.02173,4.4],[-8.79523,14.00377,4.4],[-8.8,14.04,4.4],[-8.69623,13.90477,4.4],[-8.67827,13.9012,4.4],[-8.66,13.9,4.4],[-8.8,15.36,4.4],[-8.79523,15.39623,4.4],[-8.7988,15.37827,4.4],[-8.78124,15.43,4.4],[-8.78934,15.41358,4.4],[-8.74523,15.47107,4.4],[-8.759,15.45899,4.4],[-8.77107,15.44523,4.4],[-8.73,15.48124,4.4],[-8.71358,15.48934,4.4],[-8.69623,15.49523,4.4],[-8.66,15.5,4.4],[-8.67827,15.4988,4.4],[-10.04634,17.64634,4.4],[-9.86139,17.84641,4.4],[-9.69271,18.06038,4.4],[-9.54134,18.28693,4.4],[-9.40821,18.52465,4.4],[-10.72016,18.80687,4.4],[-10.62419,18.9505,4.4],[-10.53979,19.10122,4.4],[-10.46747,19.2581,4.4],[-10.40768,19.42016,4.4],[-10.36079,19.58642,4.4],[-10.32709,19.75584,4.4],[-10.32709,20.44416,4.4],[-10.30678,19.92739,4.4],[-10.3,20.1,4.4],[-10.30678,20.27261,4.4],[-10.36079,20.61358,4.4],[-10.40768,20.77984,4.4],[-10.46747,20.9419,4.4],[-10.53979,21.09878,4.4],[-11.98642,22.23921,4.4],[-11.82016,22.19232,4.4],[-11.6581,22.13253,4.4],[-11.3505,21.97581,4.4],[-11.50122,22.06021,4.4],[-11.20687,21.87984,4.4],[-11.07121,21.77289,4.4],[-11.95717,23.52728,4.4],[-11.68994,23.47412,4.4],[-11.42771,23.40017,4.4],[-11.17209,23.30586,4.4],[-10.94437,21.65564,4.4],[-10.82711,21.52879,4.4],[-10.72016,21.39313,4.4],[-10.62419,21.2495,4.4],[-10.92465,23.19179,4.4],[-10.68693,23.05866,4.4],[-10.46039,22.90729,4.4],[-10.24642,22.73861,4.4],[-9.29414,18.77209,4.4],[-9.19983,19.02771,4.4],[-9.12588,19.28994,4.4],[-9.12588,20.91006,4.4],[-9.07272,19.55717,4.4],[-9.0407,19.82775,4.4],[-9.03,20.1,4.4],[-9.0407,20.37225,4.4],[-9.07272,20.64283,4.4],[-9.69271,22.13961,4.4],[-9.40821,21.67535,4.4],[-9.29414,21.42791,4.4],[-9.19983,21.17229,4.4],[-9.54134,21.91307,4.4],[-10.04634,22.55366,4.4],[-9.86139,22.35358,4.4],[-7.18934,12.38642,4.4],[-7.18124,12.37,4.4],[-7.1988,12.42173,4.4],[-7.19523,12.40377,4.4],[-7.159,12.34101,4.4],[-7.14523,12.32893,4.4],[-7.11358,12.31066,4.4],[-7.13,12.31876,4.4],[-7.17107,12.35477,4.4],[-7.2,12.44,4.4],[-7.2,13.76,4.4],[-7.19523,13.79624,4.4],[-7.1988,13.77827,4.4],[-7.09623,12.30477,4.4],[-7.07827,12.3012,4.4],[-7.06,12.3,4.4],[-5.74,12.3,4.4],[-5.72173,12.3012,4.4],[-5.70377,12.30477,4.4],[-5.68642,12.31066,4.4],[-5.67,12.31876,4.4],[-5.65477,12.32893,4.4],[-5.64101,12.34101,4.4],[-5.62893,12.35477,4.4],[-5.61876,12.37,4.4],[-5.61066,12.38642,4.4],[-5.60477,12.40377,4.4],[-5.6012,12.42173,4.4],[-5.6,12.44,4.4],[-5.6,13.76,4.4],[-5.6012,13.77827,4.4],[-5.60477,13.79624,4.4],[-1.55991,4.51382,4.4],[-1.44929,4.71093,4.4],[-1.22331,4.7065,4.4],[-0.71438,4.38806,4.4],[-0.70187,4.37963,4.4],[-0.26271,4.06096,4.4],[-0.24987,4.0509,4.4],[-3.98934,12.38642,4.4],[-3.98124,12.37,4.4],[-3.9988,12.42173,4.4],[-3.99523,12.40377,4.4],[-3.95899,12.34101,4.4],[-3.94523,12.32893,4.4],[-3.93,12.31876,4.4],[-3.97107,12.35477,4.4],[-4.0,12.44,4.4],[-3.91358,12.31066,4.4],[-3.89623,12.30477,4.4],[-3.87827,12.3012,4.4],[-3.86,12.3,4.4],[-4.0,13.76,4.4],[-3.99523,13.79624,4.4],[-3.9988,13.77827,4.4],[-2.54,12.3,4.4],[-2.52173,12.3012,4.4],[-2.50377,12.30477,4.4],[-2.48642,12.31066,4.4],[-2.47,12.31876,4.4],[-2.45477,12.32893,4.4],[-2.441,12.34101,4.4],[-2.42893,12.35477,4.4],[-2.41876,12.37,4.4],[-2.41066,12.38642,4.4],[-2.40477,12.40377,4.4],[-2.4012,12.42173,4.4],[-2.4,12.44,4.4],[-2.4,13.76,4.4],[-2.4012,13.77827,4.4],[-2.40477,13.79624,4.4],[-0.78934,12.38642,4.4],[-0.78124,12.37,4.4],[-0.7988,12.42173,4.4],[-0.79523,12.40377,4.4],[-0.75899,12.34101,4.4],[-0.74523,12.32893,4.4],[-0.73,12.31876,4.4],[-0.77107,12.35477,4.4],[-0.8,12.44,4.4],[-0.71358,12.31066,4.4],[-0.69623,12.30477,4.4],[-0.67827,12.3012,4.4],[-0.66,12.3,4.4],[-0.8,13.76,4.4],[-0.79523,13.79624,4.4],[-0.7988,13.77827,4.4],[-1.55991,4.51382,4.8],[-1.44929,4.71093,4.8],[-1.22331,4.7065,4.8],[-0.71438,4.38806,4.8],[-0.70187,4.37963,4.8],[-0.26271,4.06096,4.8],[-0.24987,4.0509,4.8],[-7.34,13.9,4.4],[-7.32173,13.9012,4.4],[-7.30377,13.90477,4.4],[-7.28642,13.91066,4.4],[-7.27,13.91876,4.4],[-7.25477,13.92893,4.4],[-7.241,13.941,4.4],[-7.18124,13.83,4.4],[-7.18934,13.81358,4.4],[-7.22893,13.95477,4.4],[-7.14523,13.87107,4.4],[-7.159,13.85899,4.4],[-7.17107,13.84523,4.4],[-7.11358,13.88934,4.4],[-7.13,13.88124,4.4],[-7.21876,13.97,4.4],[-7.21066,13.98642,4.4],[-7.20477,14.00377,4.4],[-7.2012,14.02173,4.4],[-7.2,14.04,4.4],[-7.27,15.48124,4.4],[-7.241,15.45899,4.4],[-7.25477,15.47107,4.4],[-7.34,15.5,4.4],[-7.30377,15.49523,4.4],[-7.32173,15.4988,4.4],[-7.28642,15.48934,4.4],[-7.2,15.36,4.4],[-7.2012,15.37827,4.4],[-7.20477,15.39623,4.4],[-7.21066,15.41358,4.4],[-7.21876,15.43,4.4],[-7.22893,15.44523,4.4],[-7.09623,13.89523,4.4],[-7.06,13.9,4.4],[-7.07827,13.8988,4.4],[-5.74,13.9,4.4],[-5.70377,13.89523,4.4],[-5.72173,13.8988,4.4],[-5.64101,13.85899,4.4],[-5.65477,13.87107,4.4],[-5.67,13.88124,4.4],[-5.68642,13.88934,4.4],[-5.61066,13.81358,4.4],[-5.61876,13.83,4.4],[-5.62893,13.84523,4.4],[-5.57107,13.95477,4.4],[-5.55899,13.941,4.4],[-5.54523,13.92893,4.4],[-5.53,13.91876,4.4],[-5.58934,13.98642,4.4],[-5.58124,13.97,4.4],[-5.5988,14.02173,4.4],[-5.59523,14.00377,4.4],[-5.6,14.04,4.4],[-5.51358,13.91066,4.4],[-5.49623,13.90477,4.4],[-5.47827,13.9012,4.4],[-5.46,13.9,4.4],[-5.6,15.36,4.4],[-5.59523,15.39623,4.4],[-5.5988,15.37827,4.4],[-5.58124,15.43,4.4],[-5.58934,15.41358,4.4],[-5.54523,15.47107,4.4],[-5.55899,15.45899,4.4],[-5.57107,15.44523,4.4],[-5.53,15.48124,4.4],[-5.49623,15.49523,4.4],[-5.51358,15.48934,4.4],[-5.46,15.5,4.4],[-5.47827,15.4988,4.4],[-4.14,13.9,4.4],[-4.12173,13.9012,4.4],[-4.10377,13.90477,4.4],[-4.08642,13.91066,4.4],[-4.07,13.91876,4.4],[-4.05477,13.92893,4.4],[-4.04101,13.941,4.4],[-3.98124,13.83,4.4],[-3.98934,13.81358,4.4],[-4.02893,13.95477,4.4],[-3.95899,13.85899,4.4],[-3.97107,13.84523,4.4],[-3.94523,13.87107,4.4],[-3.93,13.88124,4.4],[-4.01876,13.97,4.4],[-4.01066,13.98642,4.4],[-4.00477,14.00377,4.4],[-4.0012,14.02173,4.4],[-4.0,14.04,4.4],[-3.89623,13.89523,4.4],[-3.91358,13.88934,4.4],[-3.86,13.9,4.4],[-3.87827,13.8988,4.4],[-4.07,15.48124,4.4],[-4.04101,15.45899,4.4],[-4.05477,15.47107,4.4],[-4.14,15.5,4.4],[-4.10377,15.49523,4.4],[-4.12173,15.4988,4.4],[-4.08642,15.48934,4.4],[-4.0,15.36,4.4],[-4.0012,15.37827,4.4],[-4.00477,15.39623,4.4],[-4.01066,15.41358,4.4],[-4.01876,15.43,4.4],[-4.02893,15.44523,4.4],[-2.54,13.9,4.4],[-2.50377,13.89523,4.4],[-2.52173,13.8988,4.4],[-2.441,13.85899,4.4],[-2.45477,13.87107,4.4],[-2.47,13.88124,4.4],[-2.48642,13.88934,4.4],[-2.41066,13.81358,4.4],[-2.41876,13.83,4.4],[-2.42893,13.84523,4.4],[-2.37107,13.95477,4.4],[-2.35899,13.941,4.4],[-2.34523,13.92893,4.4],[-2.33,13.91876,4.4],[-2.38934,13.98642,4.4],[-2.38124,13.97,4.4],[-2.3988,14.02173,4.4],[-2.39523,14.00377,4.4],[-2.4,14.04,4.4],[-2.31358,13.91066,4.4],[-2.29623,13.90477,4.4],[-2.27827,13.9012,4.4],[-2.26,13.9,4.4],[-2.4,15.36,4.4],[-2.39523,15.39623,4.4],[-2.3988,15.37827,4.4],[-2.38124,15.43,4.4],[-2.38934,15.41358,4.4],[-2.35899,15.45899,4.4],[-2.37107,15.44523,4.4],[-2.33,15.48124,4.4],[-2.34523,15.47107,4.4],[-2.29623,15.49523,4.4],[-2.31358,15.48934,4.4],[-2.26,15.5,4.4],[-2.27827,15.4988,4.4],[-0.94,13.9,4.4],[-0.92173,13.9012,4.4],[-0.90377,13.90477,4.4],[-0.88642,13.91066,4.4],[-0.87,13.91876,4.4],[-0.85477,13.92893,4.4],[-0.84101,13.941,4.4],[-0.78124,13.83,4.4],[-0.78934,13.81358,4.4],[-0.82893,13.95477,4.4],[-0.75899,13.85899,4.4],[-0.77107,13.84523,4.4],[-0.74523,13.87107,4.4],[-0.73,13.88124,4.4],[-0.81876,13.97,4.4],[-0.81066,13.98642,4.4],[-0.80477,14.00377,4.4],[-0.8012,14.02173,4.4],[-0.8,14.04,4.4],[-0.69623,13.89523,4.4],[-0.71358,13.88934,4.4],[-0.66,13.9,4.4],[-0.67827,13.8988,4.4],[-0.84101,15.45899,4.4],[-0.85477,15.47107,4.4],[-0.87,15.48124,4.4],[-0.94,15.5,4.4],[-0.90377,15.49523,4.4],[-0.92173,15.4988,4.4],[-0.88642,15.48934,4.4],[-0.8,15.36,4.4],[-0.8012,15.37827,4.4],[-0.80477,15.39623,4.4],[-0.81066,15.41358,4.4],[-0.81876,15.43,4.4],[-0.82893,15.44523,4.4],[2.41876,-13.83,4.0],[2.42893,-13.84523,4.0],[2.441,-13.85899,4.0],[2.45477,-13.87107,4.0],[2.47,-13.88124,4.0],[2.40477,-13.79624,4.0],[2.41066,-13.81358,4.0],[2.4,-13.76,4.0],[2.4012,-13.77827,4.0],[2.52173,-13.8988,4.0],[2.54,-13.9,4.0],[2.48642,-13.88934,4.0],[2.50377,-13.89523,4.0],[2.4,-12.44,4.0],[2.4012,-12.42173,4.0],[2.41066,-12.38642,4.0],[2.40477,-12.40377,4.0],[2.41876,-12.37,4.0],[2.441,-12.34101,4.0],[2.42893,-12.35477,4.0],[2.47,-12.31876,4.0],[2.45477,-12.32893,4.0],[2.50377,-12.30477,4.0],[2.48642,-12.31066,4.0],[2.54,-12.3,4.0],[2.52173,-12.3012,4.0],[4.01876,-15.43,4.0],[4.00477,-15.39623,4.0],[4.01066,-15.41358,4.0],[4.0,-15.36,4.0],[4.0012,-15.37827,4.0],[4.02893,-15.44523,4.0],[4.04101,-15.45899,4.0],[4.05477,-15.47107,4.0],[4.07,-15.48124,4.0],[4.08642,-15.48934,4.0],[4.10377,-15.49523,4.0],[4.12173,-15.4988,4.0],[4.14,-15.5,4.0],[3.86,-13.9,4.0],[3.87827,-13.8988,4.0],[3.89623,-13.89523,4.0],[3.91358,-13.88934,4.0],[3.93,-13.88124,4.0],[3.94523,-13.87107,4.0],[4.0,-14.04,4.0],[4.0012,-14.02173,4.0],[4.01066,-13.98642,4.0],[4.00477,-14.00377,4.0],[4.01876,-13.97,4.0],[3.95899,-13.85899,4.0],[3.97107,-13.84523,4.0],[3.98124,-13.83,4.0],[4.04101,-13.941,4.0],[4.02893,-13.95477,4.0],[4.07,-13.91876,4.0],[4.05477,-13.92893,4.0],[3.98934,-13.81358,4.0],[3.99523,-13.79624,4.0],[3.9988,-13.77827,4.0],[4.0,-13.76,4.0],[4.10377,-13.90477,4.0],[4.08642,-13.91066,4.0],[4.14,-13.9,4.0],[4.12173,-13.9012,4.0],[5.46,-15.5,4.0],[5.47827,-15.4988,4.0],[5.49623,-15.49523,4.0],[5.51358,-15.48934,4.0],[5.53,-15.48124,4.0],[5.54523,-15.47107,4.0],[5.55899,-15.45899,4.0],[5.57107,-15.44523,4.0],[5.58124,-15.43,4.0],[5.58934,-15.41358,4.0],[5.59523,-15.39623,4.0],[5.5988,-15.37827,4.0],[5.6,-15.36,4.0],[5.6,-14.04,4.0],[5.5988,-14.02173,4.0],[5.59523,-14.00377,4.0],[5.58934,-13.98642,4.0],[5.46,-13.9,4.0],[5.47827,-13.9012,4.0],[5.51358,-13.91066,4.0],[5.49623,-13.90477,4.0],[5.54523,-13.92893,4.0],[5.53,-13.91876,4.0],[5.58124,-13.97,4.0],[5.57107,-13.95477,4.0],[5.55899,-13.941,4.0],[5.61876,-13.83,4.0],[5.62893,-13.84523,4.0],[5.64101,-13.85899,4.0],[5.65477,-13.87107,4.0],[5.67,-13.88124,4.0],[5.60477,-13.79624,4.0],[5.61066,-13.81358,4.0],[5.6,-13.76,4.0],[5.6012,-13.77827,4.0],[3.86,-12.3,4.0],[3.87827,-12.3012,4.0],[3.91358,-12.31066,4.0],[3.89623,-12.30477,4.0],[3.94523,-12.32893,4.0],[3.93,-12.31876,4.0],[4.0,-12.44,4.0],[3.9988,-12.42173,4.0],[3.99523,-12.40377,4.0],[3.98934,-12.38642,4.0],[3.98124,-12.37,4.0],[3.97107,-12.35477,4.0],[3.95899,-12.34101,4.0],[5.6,-12.44,4.0],[5.6012,-12.42173,4.0],[5.61066,-12.38642,4.0],[5.60477,-12.40377,4.0],[5.64101,-12.34101,4.0],[5.62893,-12.35477,4.0],[5.61876,-12.37,4.0],[5.67,-12.31876,4.0],[5.65477,-12.32893,4.0],[5.72173,-13.8988,4.0],[5.74,-13.9,4.0],[5.68642,-13.88934,4.0],[5.70377,-13.89523,4.0],[7.20477,-15.39623,4.0],[7.21066,-15.41358,4.0],[7.2,-15.36,4.0],[7.2012,-15.37827,4.0],[7.21876,-15.43,4.0],[7.22893,-15.44523,4.0],[7.241,-15.45899,4.0],[7.25477,-15.47107,4.0],[7.27,-15.48124,4.0],[7.28642,-15.48934,4.0],[7.30377,-15.49523,4.0],[7.32173,-15.4988,4.0],[7.34,-15.5,4.0],[7.06,-13.9,4.0],[7.07827,-13.8988,4.0],[7.09623,-13.89523,4.0],[7.11358,-13.88934,4.0],[7.13,-13.88124,4.0],[7.14523,-13.87107,4.0],[7.2,-14.04,4.0],[7.2012,-14.02173,4.0],[7.21066,-13.98642,4.0],[7.20477,-14.00377,4.0],[7.159,-13.85899,4.0],[7.17107,-13.84523,4.0],[7.18124,-13.83,4.0],[7.241,-13.941,4.0],[7.22893,-13.95477,4.0],[7.21876,-13.97,4.0],[7.27,-13.91876,4.0],[7.25477,-13.92893,4.0],[7.18934,-13.81358,4.0],[7.19523,-13.79624,4.0],[7.1988,-13.77827,4.0],[7.2,-13.76,4.0],[7.30377,-13.90477,4.0],[7.28642,-13.91066,4.0],[7.32173,-13.9012,4.0],[7.34,-13.9,4.0],[5.70377,-12.30477,4.0],[5.68642,-12.31066,4.0],[5.74,-12.3,4.0],[5.72173,-12.3012,4.0],[7.06,-12.3,4.0],[7.07827,-12.3012,4.0],[7.11358,-12.31066,4.0],[7.09623,-12.30477,4.0],[7.14523,-12.32893,4.0],[7.13,-12.31876,4.0],[7.2,-12.44,4.0],[7.1988,-12.42173,4.0],[7.19523,-12.40377,4.0],[7.18934,-12.38642,4.0],[7.18124,-12.37,4.0],[7.17107,-12.35477,4.0],[7.159,-12.34101,4.0],[8.66,-15.5,4.0],[8.67827,-15.4988,4.0],[8.69623,-15.49523,4.0],[8.71358,-15.48934,4.0],[8.73,-15.48124,4.0],[8.74523,-15.47107,4.0],[8.759,-15.45899,4.0],[8.77107,-15.44523,4.0],[8.78124,-15.43,4.0],[8.78934,-15.41358,4.0],[8.79523,-15.39623,4.0],[8.7988,-15.37827,4.0],[8.8,-15.36,4.0],[8.8,-14.04,4.0],[8.7988,-14.02173,4.0],[8.79523,-14.00377,4.0],[8.78934,-13.98642,4.0],[8.66,-13.9,4.0],[8.67827,-13.9012,4.0],[8.71358,-13.91066,4.0],[8.69623,-13.90477,4.0],[8.74523,-13.92893,4.0],[8.73,-13.91876,4.0],[8.78124,-13.97,4.0],[8.77107,-13.95477,4.0],[8.759,-13.941,4.0],[8.81876,-13.83,4.0],[8.82893,-13.84523,4.0],[8.84101,-13.85899,4.0],[8.85477,-13.87107,4.0],[8.87,-13.88124,4.0],[8.80477,-13.79624,4.0],[8.81066,-13.81358,4.0],[8.8,-13.76,4.0],[8.8012,-13.77827,4.0],[8.92173,-13.8988,4.0],[8.88642,-13.88934,4.0],[8.90377,-13.89523,4.0],[8.94,-13.9,4.0],[8.8,-12.44,4.0],[8.8012,-12.42173,4.0],[8.81066,-12.38642,4.0],[8.80477,-12.40377,4.0],[8.84101,-12.34101,4.0],[8.82893,-12.35477,4.0],[8.81876,-12.37,4.0],[8.87,-12.31876,4.0],[8.85477,-12.32893,4.0],[8.90377,-12.30477,4.0],[8.88642,-12.31066,4.0],[8.92173,-12.3012,4.0],[8.94,-12.3,4.0],[10.40477,-15.39623,4.0],[10.41066,-15.41358,4.0],[10.4,-15.36,4.0],[10.4012,-15.37827,4.0],[10.41876,-15.43,4.0],[10.42893,-15.44523,4.0],[10.441,-15.45899,4.0],[10.45477,-15.47107,4.0],[10.47,-15.48124,4.0],[10.48642,-15.48934,4.0],[10.50377,-15.49523,4.0],[10.52173,-15.4988,4.0],[10.54,-15.5,4.0],[10.26,-13.9,4.0],[10.27827,-13.8988,4.0],[10.29624,-13.89523,4.0],[10.31358,-13.88934,4.0],[10.33,-13.88124,4.0],[10.34523,-13.87107,4.0],[10.4,-14.04,4.0],[10.4012,-14.02173,4.0],[10.41066,-13.98642,4.0],[10.40477,-14.00377,4.0],[10.35899,-13.85899,4.0],[10.37107,-13.84523,4.0],[10.38124,-13.83,4.0],[10.441,-13.941,4.0],[10.42893,-13.95477,4.0],[10.41876,-13.97,4.0],[10.47,-13.91876,4.0],[10.45477,-13.92893,4.0],[10.38934,-13.81358,4.0],[10.39523,-13.79624,4.0],[10.3988,-13.77827,4.0],[10.4,-13.76,4.0],[10.50377,-13.90477,4.0],[10.48642,-13.91066,4.0],[10.52173,-13.9012,4.0],[10.54,-13.9,4.0],[10.26,-12.3,4.0],[10.27827,-12.3012,4.0],[10.31358,-12.31066,4.0],[10.29624,-12.30477,4.0],[10.34523,-12.32893,4.0],[10.33,-12.31876,4.0],[10.4,-12.44,4.0],[10.3988,-12.42173,4.0],[10.39523,-12.40377,4.0],[10.38934,-12.38642,4.0],[10.38124,-12.37,4.0],[10.37107,-12.35477,4.0],[10.35899,-12.34101,4.0],[11.86,-15.5,4.0],[11.87827,-15.4988,4.0],[11.89623,-15.49523,4.0],[11.91358,-15.48934,4.0],[11.93,-15.48124,4.0],[11.94523,-15.47107,4.0],[11.95899,-15.45899,4.0],[11.97107,-15.44523,4.0],[11.98124,-15.43,4.0],[11.98934,-15.41358,4.0],[11.99523,-15.39623,4.0],[11.9988,-15.37827,4.0],[12.0,-15.36,4.0],[12.0,-14.04,4.0],[11.9988,-14.02173,4.0],[11.99523,-14.00377,4.0],[11.98934,-13.98642,4.0],[11.86,-13.9,4.0],[11.87827,-13.9012,4.0],[11.91358,-13.91066,4.0],[11.89623,-13.90477,4.0],[11.94523,-13.92893,4.0],[11.93,-13.91876,4.0],[11.98124,-13.97,4.0],[11.97107,-13.95477,4.0],[11.95899,-13.941,4.0],[12.01876,-13.83,4.0],[12.02893,-13.84523,4.0],[12.04101,-13.85899,4.0],[12.05477,-13.87107,4.0],[12.07,-13.88124,4.0],[12.00477,-13.79624,4.0],[12.01066,-13.81358,4.0],[12.0,-13.76,4.0],[12.0012,-13.77827,4.0],[12.12173,-13.8988,4.0],[12.08642,-13.88934,4.0],[12.10377,-13.89523,4.0],[12.14,-13.9,4.0],[13.46,-13.9,4.0],[13.47827,-13.8988,4.0],[13.49623,-13.89523,4.0],[13.51358,-13.88934,4.0],[13.53,-13.88124,4.0],[13.54523,-13.87107,4.0],[12.0,-12.44,4.0],[12.0012,-12.42173,4.0],[12.01066,-12.38642,4.0],[12.00477,-12.40377,4.0],[12.04101,-12.34101,4.0],[12.02893,-12.35477,4.0],[12.01876,-12.37,4.0],[12.07,-12.31876,4.0],[12.05477,-12.32893,4.0],[12.10377,-12.30477,4.0],[12.08642,-12.31066,4.0],[12.12173,-12.3012,4.0],[12.14,-12.3,4.0],[13.47827,-12.3012,4.0],[13.46,-12.3,4.0],[13.51358,-12.31066,4.0],[13.49623,-12.30477,4.0],[13.54523,-12.32893,4.0],[13.53,-12.31876,4.0],[13.559,-13.85899,4.0],[13.57107,-13.84523,4.0],[13.58124,-13.83,4.0],[13.58934,-13.81358,4.0],[13.59523,-13.79624,4.0],[13.5988,-13.77827,4.0],[13.6,-13.76,4.0],[13.6,-12.44,4.0],[13.5988,-12.42173,4.0],[13.59523,-12.40377,4.0],[13.58934,-12.38642,4.0],[13.58124,-12.37,4.0],[13.57107,-12.35477,4.0],[13.559,-12.34101,4.0],[12.15,-6.5,4.0],[13.29831,-7.00169,4.0],[13.29831,-5.99831,4.0],[13.8,-8.15,4.0],[14.30169,-7.00169,4.0],[14.30169,-5.99831,4.0],[15.45,-6.5,4.0],[13.8,-4.85,4.0],[13.39024,-0.25257,4.0],[13.41194,-0.29963,4.0],[13.49813,-0.42864,4.0],[13.53331,-0.46669,4.0],[13.43726,-0.34485,4.0],[13.46605,-0.38794,4.0],[13.35824,-0.15407,4.0],[13.34813,-0.10325,4.0],[13.3723,-0.20395,4.0],[13.34203,-0.05178,4.0],[13.34,0.0,4.0],[13.34203,0.05178,4.0],[13.34813,0.10325,4.0],[13.35824,0.15407,4.0],[13.3723,0.20395,4.0],[13.39024,0.25257,4.0],[13.41194,0.29963,4.0],[13.43726,0.34485,4.0],[13.46605,0.38794,4.0],[13.49813,0.42864,4.0],[13.53331,0.46669,4.0],[13.65515,-0.56274,4.0],[13.70037,-0.58806,4.0],[13.79605,-0.6277,4.0],[13.74743,-0.60976,4.0],[13.57136,-0.50187,4.0],[13.61206,-0.53395,4.0],[13.84593,-0.64176,4.0],[13.89675,-0.65187,4.0],[13.94822,-0.65797,4.0],[14.0,-0.66,4.0],[14.05178,-0.65797,4.0],[14.10325,-0.65187,4.0],[14.15407,-0.64176,4.0],[14.20395,-0.6277,4.0],[14.25257,-0.60976,4.0],[14.29963,-0.58806,4.0],[14.34485,-0.56274,4.0],[14.38794,-0.53395,4.0],[14.42864,-0.50187,4.0],[14.46669,-0.46669,4.0],[14.50187,-0.42864,4.0],[14.53395,-0.38794,4.0],[13.57136,0.50187,4.0],[13.61206,0.53395,4.0],[13.65515,0.56274,4.0],[13.70037,0.58806,4.0],[13.74743,0.60976,4.0],[13.79605,0.6277,4.0],[13.84593,0.64176,4.0],[13.89675,0.65187,4.0],[13.94822,0.65797,4.0],[14.0,0.66,4.0],[14.05178,0.65797,4.0],[14.10325,0.65187,4.0],[14.15407,0.64176,4.0],[14.20395,0.6277,4.0],[14.25257,0.60976,4.0],[14.29963,0.58806,4.0],[14.34485,0.56274,4.0],[14.38794,0.53395,4.0],[14.42864,0.50187,4.0],[14.46669,0.46669,4.0],[14.50187,0.42864,4.0],[14.53395,0.38794,4.0],[14.56274,-0.34485,4.0],[14.58806,-0.29963,4.0],[14.60976,-0.25257,4.0],[14.6277,-0.20395,4.0],[14.64176,-0.15407,4.0],[14.65187,-0.10325,4.0],[14.65797,-0.05178,4.0],[14.65797,0.05178,4.0],[14.66,0.0,4.0],[14.65187,0.10325,4.0],[14.6277,0.20395,4.0],[14.64176,0.15407,4.0],[14.56274,0.34485,4.0],[14.58806,0.29963,4.0],[14.60976,0.25257,4.0],[2.41876,-13.83,4.4],[2.42893,-13.84523,4.4],[2.441,-13.85899,4.4],[2.45477,-13.87107,4.4],[2.47,-13.88124,4.4],[2.40477,-13.79624,4.4],[2.41066,-13.81358,4.4],[2.4,-13.76,4.4],[2.4012,-13.77827,4.4],[2.52173,-13.8988,4.4],[2.54,-13.9,4.4],[2.48642,-13.88934,4.4],[2.50377,-13.89523,4.4],[2.4,-12.44,4.4],[2.4012,-12.42173,4.4],[2.41066,-12.38642,4.4],[2.40477,-12.40377,4.4],[2.41876,-12.37,4.4],[2.441,-12.34101,4.4],[2.42893,-12.35477,4.4],[2.47,-12.31876,4.4],[2.45477,-12.32893,4.4],[2.50377,-12.30477,4.4],[2.48642,-12.31066,4.4],[2.54,-12.3,4.4],[2.52173,-12.3012,4.4],[1.66515,-6.67647,4.4],[1.71219,-6.74122,4.4],[1.73938,-6.77062,4.4],[1.6874,-6.70977,4.4],[1.61496,-6.5676,4.4],[1.60409,-6.52906,4.4],[1.59628,-6.48978,4.4],[1.59157,-6.45001,4.4],[1.59,-6.41,4.4],[1.59157,-6.36999,4.4],[1.64559,-6.64154,4.4],[1.62882,-6.60517,4.4],[1.59628,-6.33022,4.4],[1.60409,-6.29094,4.4],[1.61496,-6.2524,4.4],[1.62882,-6.21483,4.4],[1.64559,-6.17846,4.4],[1.66515,-6.14353,4.4],[1.6874,-6.11023,4.4],[1.71219,-6.07878,4.4],[1.73938,-6.04938,4.4],[1.80023,-6.8226,4.4],[1.83353,-6.84485,4.4],[1.76878,-6.79781,4.4],[1.90483,-6.88118,4.4],[1.86846,-6.86441,4.4],[1.76878,-6.02219,4.4],[1.80023,-5.9974,4.4],[1.83353,-5.97515,4.4],[1.86846,-5.95559,4.4],[1.90483,-5.93882,4.4],[1.9424,-5.92496,4.4],[1.98094,-5.91409,4.4],[2.02022,-5.90628,4.4],[2.05999,-5.90157,4.4],[2.1,-5.9,4.4],[2.14001,-5.90157,4.4],[2.17978,-5.90628,4.4],[2.21906,-5.91409,4.4],[2.2576,-5.92496,4.4],[2.29517,-5.93882,4.4],[4.01876,-15.43,4.4],[4.00477,-15.39623,4.4],[4.01066,-15.41358,4.4],[4.0,-15.36,4.4],[4.0012,-15.37827,4.4],[4.02893,-15.44523,4.4],[4.04101,-15.45899,4.4],[4.05477,-15.47107,4.4],[4.07,-15.48124,4.4],[4.08642,-15.48934,4.4],[4.10377,-15.49523,4.4],[4.12173,-15.4988,4.4],[4.14,-15.5,4.4],[3.86,-13.9,4.4],[3.87827,-13.8988,4.4],[3.89623,-13.89523,4.4],[3.91358,-13.88934,4.4],[3.93,-13.88124,4.4],[3.94523,-13.87107,4.4],[4.0,-14.04,4.4],[4.0012,-14.02173,4.4],[4.01066,-13.98642,4.4],[4.00477,-14.00377,4.4],[4.01876,-13.97,4.4],[3.95899,-13.85899,4.4],[3.97107,-13.84523,4.4],[3.98124,-13.83,4.4],[4.04101,-13.941,4.4],[4.02893,-13.95477,4.4],[4.07,-13.91876,4.4],[4.05477,-13.92893,4.4],[3.98934,-13.81358,4.4],[3.99523,-13.79624,4.4],[3.9988,-13.77827,4.4],[4.0,-13.76,4.4],[4.10377,-13.90477,4.4],[4.08642,-13.91066,4.4],[4.14,-13.9,4.4],[4.12173,-13.9012,4.4],[5.46,-15.5,4.4],[5.47827,-15.4988,4.4],[5.49623,-15.49523,4.4],[5.51358,-15.48934,4.4],[5.53,-15.48124,4.4],[5.54523,-15.47107,4.4],[5.55899,-15.45899,4.4],[5.57107,-15.44523,4.4],[5.58124,-15.43,4.4],[5.58934,-15.41358,4.4],[5.59523,-15.39623,4.4],[5.5988,-15.37827,4.4],[5.6,-15.36,4.4],[5.6,-14.04,4.4],[5.5988,-14.02173,4.4],[5.59523,-14.00377,4.4],[5.58934,-13.98642,4.4],[5.46,-13.9,4.4],[5.47827,-13.9012,4.4],[5.51358,-13.91066,4.4],[5.49623,-13.90477,4.4],[5.54523,-13.92893,4.4],[5.53,-13.91876,4.4],[5.58124,-13.97,4.4],[5.57107,-13.95477,4.4],[5.55899,-13.941,4.4],[5.61876,-13.83,4.4],[5.62893,-13.84523,4.4],[5.64101,-13.85899,4.4],[5.65477,-13.87107,4.4],[5.67,-13.88124,4.4],[5.60477,-13.79624,4.4],[5.61066,-13.81358,4.4],[5.6,-13.76,4.4],[5.6012,-13.77827,4.4],[3.86,-12.3,4.4],[3.87827,-12.3012,4.4],[3.91358,-12.31066,4.4],[3.89623,-12.30477,4.4],[3.94523,-12.32893,4.4],[3.93,-12.31876,4.4],[4.0,-12.44,4.4],[3.9988,-12.42173,4.4],[3.99523,-12.40377,4.4],[3.98934,-12.38642,4.4],[3.98124,-12.37,4.4],[3.97107,-12.35477,4.4],[3.95899,-12.34101,4.4],[5.6,-12.44,4.4],[5.6012,-12.42173,4.4],[5.61066,-12.38642,4.4],[5.60477,-12.40377,4.4],[5.64101,-12.34101,4.4],[5.62893,-12.35477,4.4],[5.61876,-12.37,4.4],[5.67,-12.31876,4.4],[5.65477,-12.32893,4.4],[5.72173,-13.8988,4.4],[5.74,-13.9,4.4],[5.68642,-13.88934,4.4],[5.70377,-13.89523,4.4],[7.20477,-15.39623,4.4],[7.21066,-15.41358,4.4],[7.2,-15.36,4.4],[7.2012,-15.37827,4.4],[7.21876,-15.43,4.4],[7.22893,-15.44523,4.4],[7.241,-15.45899,4.4],[7.25477,-15.47107,4.4],[7.27,-15.48124,4.4],[7.28642,-15.48934,4.4],[7.30377,-15.49523,4.4],[7.32173,-15.4988,4.4],[7.34,-15.5,4.4],[7.06,-13.9,4.4],[7.07827,-13.8988,4.4],[7.09623,-13.89523,4.4],[7.11358,-13.88934,4.4],[7.13,-13.88124,4.4],[7.14523,-13.87107,4.4],[7.2,-14.04,4.4],[7.2012,-14.02173,4.4],[7.21066,-13.98642,4.4],[7.20477,-14.00377,4.4],[7.159,-13.85899,4.4],[7.17107,-13.84523,4.4],[7.18124,-13.83,4.4],[7.241,-13.941,4.4],[7.22893,-13.95477,4.4],[7.21876,-13.97,4.4],[7.27,-13.91876,4.4],[7.25477,-13.92893,4.4],[7.18934,-13.81358,4.4],[7.19523,-13.79624,4.4],[7.1988,-13.77827,4.4],[7.2,-13.76,4.4],[7.30377,-13.90477,4.4],[7.28642,-13.91066,4.4],[7.32173,-13.9012,4.4],[7.34,-13.9,4.4],[5.70377,-12.30477,4.4],[5.68642,-12.31066,4.4],[5.74,-12.3,4.4],[5.72173,-12.3012,4.4],[7.06,-12.3,4.4],[7.07827,-12.3012,4.4],[7.11358,-12.31066,4.4],[7.09623,-12.30477,4.4],[7.14523,-12.32893,4.4],[7.13,-12.31876,4.4],[7.2,-12.44,4.4],[7.1988,-12.42173,4.4],[7.19523,-12.40377,4.4],[7.18934,-12.38642,4.4],[7.18124,-12.37,4.4],[7.17107,-12.35477,4.4],[7.159,-12.34101,4.4],[3.90483,-7.69118,4.4],[3.9424,-7.70504,4.4],[4.02022,-7.72372,4.4],[4.05999,-7.72843,4.4],[3.98094,-7.71591,4.4],[4.1,-7.73,4.4],[4.14001,-7.72843,4.4],[4.17978,-7.72372,4.4],[4.21906,-7.71591,4.4],[4.2576,-7.70504,4.4],[4.29517,-7.69118,4.4],[4.33154,-7.67441,4.4],[4.36647,-7.65485,4.4],[4.39977,-7.6326,4.4],[4.43122,-7.60781,4.4],[4.46062,-7.58062,4.4],[4.48781,-7.55122,4.4],[4.5126,-7.51977,4.4],[4.53485,-7.48647,4.4],[4.55441,-7.45154,4.4],[4.57118,-7.41517,4.4],[4.58504,-7.3776,4.4],[4.59591,-7.33906,4.4],[4.60372,-7.29978,4.4],[4.60843,-7.26001,4.4],[4.53485,-6.95353,4.4],[4.57118,-7.02483,4.4],[4.55441,-6.98846,4.4],[4.61,-7.22,4.4],[4.60843,-7.17999,4.4],[4.60372,-7.14022,4.4],[4.59591,-7.10094,4.4],[4.58504,-7.0624,4.4],[4.29517,-6.74882,4.4],[4.39977,-6.8074,4.4],[4.43122,-6.83219,4.4],[4.33154,-6.76559,4.4],[4.36647,-6.78515,4.4],[4.48781,-6.88878,4.4],[4.46062,-6.85938,4.4],[4.5126,-6.92023,4.4],[1.66515,-6.67647,4.8],[1.71219,-6.74122,4.8],[1.73938,-6.77062,4.8],[1.6874,-6.70977,4.8],[1.61496,-6.5676,4.8],[1.60409,-6.52906,4.8],[1.59628,-6.48978,4.8],[1.59157,-6.45001,4.8],[1.59,-6.41,4.8],[1.59157,-6.36999,4.8],[1.64559,-6.64154,4.8],[1.62882,-6.60517,4.8],[1.59628,-6.33022,4.8],[1.60409,-6.29094,4.8],[1.61496,-6.2524,4.8],[1.62882,-6.21483,4.8],[1.64559,-6.17846,4.8],[1.66515,-6.14353,4.8],[1.6874,-6.11023,4.8],[1.71219,-6.07878,4.8],[1.73938,-6.04938,4.8],[1.80023,-6.8226,4.8],[1.83353,-6.84485,4.8],[1.76878,-6.79781,4.8],[1.90483,-6.88118,4.8],[1.86846,-6.86441,4.8],[1.76878,-6.02219,4.8],[1.80023,-5.9974,4.8],[1.83353,-5.97515,4.8],[1.86846,-5.95559,4.8],[1.90483,-5.93882,4.8],[1.9424,-5.92496,4.8],[1.98094,-5.91409,4.8],[2.02022,-5.90628,4.8],[2.05999,-5.90157,4.8],[2.1,-5.9,4.8],[2.14001,-5.90157,4.8],[2.17978,-5.90628,4.8],[2.21906,-5.91409,4.8],[2.2576,-5.92496,4.8],[2.29517,-5.93882,4.8],[3.90483,-7.69118,4.8],[3.9424,-7.70504,4.8],[4.02022,-7.72372,4.8],[4.05999,-7.72843,4.8],[3.98094,-7.71591,4.8],[4.1,-7.73,4.8],[4.14001,-7.72843,4.8],[4.17978,-7.72372,4.8],[4.21906,-7.71591,4.8],[4.2576,-7.70504,4.8],[4.29517,-7.69118,4.8],[4.33154,-7.67441,4.8],[4.36647,-7.65485,4.8],[4.39977,-7.6326,4.8],[4.43122,-7.60781,4.8],[4.46062,-7.58062,4.8],[4.48781,-7.55122,4.8],[4.5126,-7.51977,4.8],[4.53485,-7.48647,4.8],[4.55441,-7.45154,4.8],[4.57118,-7.41517,4.8],[4.58504,-7.3776,4.8],[4.59591,-7.33906,4.8],[4.60372,-7.29978,4.8],[4.60843,-7.26001,4.8],[4.53485,-6.95353,4.8],[4.57118,-7.02483,4.8],[4.55441,-6.98846,4.8],[4.61,-7.22,4.8],[4.60843,-7.17999,4.8],[4.60372,-7.14022,4.8],[4.59591,-7.10094,4.8],[4.58504,-7.0624,4.8],[4.29517,-6.74882,4.8],[4.39977,-6.8074,4.8],[4.43122,-6.83219,4.8],[4.33154,-6.76559,4.8],[4.36647,-6.78515,4.8],[4.48781,-6.88878,4.8],[4.46062,-6.85938,4.8],[4.5126,-6.92023,4.8],[-0.19661,-2.02336,4.4],[-0.0322,-1.81816,4.4],[0.12011,-1.60618,4.4],[0.25647,-1.38549,4.4],[0.3732,-1.15407,4.4],[0.46675,-0.9097,4.4],[1.23273,-0.93504,4.4],[1.62528,-1.51278,4.4],[1.4363,-1.22942,4.4],[2.38486,-3.92355,4.4],[2.42247,-3.73529,4.4],[2.42461,-3.71846,4.4],[2.43629,-3.50859,4.4],[2.43614,-3.49288,4.4],[3.09017,-3.9876,4.4],[2.21013,-2.56091,4.4],[2.20699,-2.55359,4.4],[2.09058,-2.30541,4.4],[2.09343,-2.31109,4.4],[2.41805,-3.26417,4.4],[2.41989,-3.27794,4.4],[2.37531,-3.04344,4.4],[2.37249,-3.03195,4.4],[2.30152,-2.79542,4.4],[2.30471,-2.80469,4.4],[1.79826,-1.78597,4.4],[1.95385,-2.04987,4.4],[1.95629,-2.05421,4.4],[0.53359,-0.64987,4.4],[0.57102,-0.3644,4.4],[0.66081,-0.26361,4.4],[0.78754,-0.31009,4.4],[1.01597,-0.62882,4.4],[1.60444,1.52683,4.4],[0.13886,3.72134,4.4],[0.12614,3.73299,4.4],[0.45829,3.40515,4.4],[0.47036,3.3922,4.4],[0.73981,3.07872,4.4],[0.75069,3.06499,4.4],[0.98599,2.74146,4.4],[0.97675,2.75518,4.4],[1.1826,2.42352,4.4],[1.17526,2.43629,4.4],[1.4825,1.8202,4.4],[1.48601,1.8122,4.4],[1.34166,2.12398,4.4],[1.34705,2.11313,4.4],[2.15489,0.28144,4.4],[2.66035,-0.27499,4.4],[2.46199,-0.1037,4.4],[2.29605,0.08132,4.4],[1.8175,0.98065,4.4],[1.92144,0.73107,4.4],[2.03199,0.49788,4.4],[2.89958,-0.43328,4.4],[3.19867,-0.58337,4.4],[3.22777,-0.60091,4.4],[3.49213,-0.78951,4.4],[3.51022,-0.80391,4.4],[3.82683,-4.07511,4.4],[4.04335,-4.10725,4.4],[4.14419,-3.90925,4.4],[4.15043,-3.89588,4.4],[4.23825,-3.69032,4.4],[4.24392,-3.67561,4.4],[4.31742,-3.46244,4.4],[4.32235,-3.44612,4.4],[4.37941,-3.22683,4.4],[4.38332,-3.2087,4.4],[4.42182,-2.98477,4.4],[4.42433,-2.96469,4.4],[4.44212,-2.73761,4.4],[4.44274,-2.71558,4.4],[4.43771,-2.48684,4.4],[4.4359,-2.4631,4.4],[4.4059,-2.23418,4.4],[4.40116,-2.20924,4.4],[4.10664,-1.46316,4.4],[4.12083,-1.48621,4.4],[3.95551,-1.24837,4.4],[3.93913,-1.22782,4.4],[3.7347,-1.00273,4.4],[3.75238,-1.02027,4.4],[4.34407,-1.98162,4.4],[4.33607,-1.9563,4.4],[4.24976,-1.73147,4.4],[4.23848,-1.70676,4.4],[-0.19661,-2.02336,4.8],[-0.0322,-1.81816,4.8],[0.12011,-1.60618,4.8],[0.25647,-1.38549,4.8],[0.3732,-1.15407,4.8],[0.46675,-0.9097,4.8],[1.23273,-0.93504,4.8],[1.62528,-1.51278,4.8],[1.4363,-1.22942,4.8],[2.38486,-3.92355,4.8],[2.42247,-3.73529,4.8],[2.42461,-3.71846,4.8],[2.43629,-3.50859,4.8],[2.43614,-3.49288,4.8],[3.09017,-3.9876,4.8],[2.21013,-2.56091,4.8],[2.20699,-2.55359,4.8],[2.09058,-2.30541,4.8],[2.09343,-2.31109,4.8],[2.41805,-3.26417,4.8],[2.41989,-3.27794,4.8],[2.37531,-3.04344,4.8],[2.37249,-3.03195,4.8],[2.30152,-2.79542,4.8],[2.30471,-2.80469,4.8],[1.79826,-1.78597,4.8],[1.95385,-2.04987,4.8],[1.95629,-2.05421,4.8],[0.53359,-0.64987,4.8],[0.57102,-0.3644,4.8],[0.66081,-0.26361,4.8],[0.78754,-0.31009,4.8],[1.01597,-0.62882,4.8],[1.60444,1.52683,4.8],[0.13886,3.72134,4.8],[0.12614,3.73299,4.8],[0.45829,3.40515,4.8],[0.47036,3.3922,4.8],[0.73981,3.07872,4.8],[0.75069,3.06499,4.8],[0.98599,2.74146,4.8],[0.97675,2.75518,4.8],[1.1826,2.42352,4.8],[1.17526,2.43629,4.8],[1.4825,1.8202,4.8],[1.48601,1.8122,4.8],[1.34166,2.12398,4.8],[1.34705,2.11313,4.8],[2.15489,0.28144,4.8],[2.66035,-0.27499,4.8],[2.46199,-0.1037,4.8],[2.29605,0.08132,4.8],[1.8175,0.98065,4.8],[1.92144,0.73107,4.8],[2.03199,0.49788,4.8],[2.89958,-0.43328,4.8],[3.19867,-0.58337,4.8],[3.22777,-0.60091,4.8],[3.49213,-0.78951,4.8],[3.51022,-0.80391,4.8],[3.82683,-4.07511,4.8],[4.04335,-4.10725,4.8],[4.14419,-3.90925,4.8],[4.15043,-3.89588,4.8],[4.23825,-3.69032,4.8],[4.24392,-3.67561,4.8],[4.31742,-3.46244,4.8],[4.32235,-3.44612,4.8],[4.37941,-3.22683,4.8],[4.38332,-3.2087,4.8],[4.42182,-2.98477,4.8],[4.42433,-2.96469,4.8],[4.44212,-2.73761,4.8],[4.44274,-2.71558,4.8],[4.43771,-2.48684,4.8],[4.4359,-2.4631,4.8],[4.4059,-2.23418,4.8],[4.40116,-2.20924,4.8],[4.10664,-1.46316,4.8],[4.12083,-1.48621,4.8],[3.95551,-1.24837,4.8],[3.93913,-1.22782,4.8],[3.7347,-1.00273,4.8],[3.75238,-1.02027,4.8],[4.34407,-1.98162,4.8],[4.33607,-1.9563,4.8],[4.24976,-1.73147,4.8],[4.23848,-1.70676,4.8],[8.66,-15.5,4.4],[8.67827,-15.4988,4.4],[8.69623,-15.49523,4.4],[8.71358,-15.48934,4.4],[8.73,-15.48124,4.4],[8.74523,-15.47107,4.4],[8.759,-15.45899,4.4],[8.77107,-15.44523,4.4],[8.78124,-15.43,4.4],[8.78934,-15.41358,4.4],[8.79523,-15.39623,4.4],[8.7988,-15.37827,4.4],[8.8,-15.36,4.4],[8.8,-14.04,4.4],[8.7988,-14.02173,4.4],[8.79523,-14.00377,4.4],[8.78934,-13.98642,4.4],[8.66,-13.9,4.4],[8.67827,-13.9012,4.4],[8.71358,-13.91066,4.4],[8.69623,-13.90477,4.4],[8.74523,-13.92893,4.4],[8.73,-13.91876,4.4],[8.78124,-13.97,4.4],[8.77107,-13.95477,4.4],[8.759,-13.941,4.4],[8.81876,-13.83,4.4],[8.82893,-13.84523,4.4],[8.84101,-13.85899,4.4],[8.85477,-13.87107,4.4],[8.87,-13.88124,4.4],[8.80477,-13.79624,4.4],[8.81066,-13.81358,4.4],[8.8,-13.76,4.4],[8.8012,-13.77827,4.4],[8.92173,-13.8988,4.4],[8.88642,-13.88934,4.4],[8.90377,-13.89523,4.4],[8.94,-13.9,4.4],[8.8,-12.44,4.4],[8.8012,-12.42173,4.4],[8.81066,-12.38642,4.4],[8.80477,-12.40377,4.4],[8.84101,-12.34101,4.4],[8.82893,-12.35477,4.4],[8.81876,-12.37,4.4],[8.87,-12.31876,4.4],[8.85477,-12.32893,4.4],[8.90377,-12.30477,4.4],[8.88642,-12.31066,4.4],[8.92173,-12.3012,4.4],[8.94,-12.3,4.4],[10.40477,-15.39623,4.4],[10.41066,-15.41358,4.4],[10.4,-15.36,4.4],[10.4012,-15.37827,4.4],[10.41876,-15.43,4.4],[10.42893,-15.44523,4.4],[10.441,-15.45899,4.4],[10.45477,-15.47107,4.4],[10.47,-15.48124,4.4],[10.48642,-15.48934,4.4],[10.50377,-15.49523,4.4],[10.52173,-15.4988,4.4],[10.54,-15.5,4.4],[10.26,-13.9,4.4],[10.27827,-13.8988,4.4],[10.29624,-13.89523,4.4],[10.31358,-13.88934,4.4],[10.33,-13.88124,4.4],[10.34523,-13.87107,4.4],[10.4,-14.04,4.4],[10.4012,-14.02173,4.4],[10.41066,-13.98642,4.4],[10.40477,-14.00377,4.4],[10.35899,-13.85899,4.4],[10.37107,-13.84523,4.4],[10.38124,-13.83,4.4],[10.441,-13.941,4.4],[10.42893,-13.95477,4.4],[10.41876,-13.97,4.4],[10.47,-13.91876,4.4],[10.45477,-13.92893,4.4],[10.38934,-13.81358,4.4],[10.39523,-13.79624,4.4],[10.3988,-13.77827,4.4],[10.4,-13.76,4.4],[10.50377,-13.90477,4.4],[10.48642,-13.91066,4.4],[10.52173,-13.9012,4.4],[10.54,-13.9,4.4],[10.26,-12.3,4.4],[10.27827,-12.3012,4.4],[10.31358,-12.31066,4.4],[10.29624,-12.30477,4.4],[10.34523,-12.32893,4.4],[10.33,-12.31876,4.4],[10.4,-12.44,4.4],[10.3988,-12.42173,4.4],[10.39523,-12.40377,4.4],[10.38934,-12.38642,4.4],[10.38124,-12.37,4.4],[10.37107,-12.35477,4.4],[10.35899,-12.34101,4.4],[11.86,-15.5,4.4],[11.87827,-15.4988,4.4],[11.89623,-15.49523,4.4],[11.91358,-15.48934,4.4],[11.93,-15.48124,4.4],[11.94523,-15.47107,4.4],[11.95899,-15.45899,4.4],[11.97107,-15.44523,4.4],[11.98124,-15.43,4.4],[11.98934,-15.41358,4.4],[11.99523,-15.39623,4.4],[11.9988,-15.37827,4.4],[12.0,-15.36,4.4],[12.0,-14.04,4.4],[11.9988,-14.02173,4.4],[11.99523,-14.00377,4.4],[11.98934,-13.98642,4.4],[11.86,-13.9,4.4],[11.87827,-13.9012,4.4],[11.91358,-13.91066,4.4],[11.89623,-13.90477,4.4],[11.94523,-13.92893,4.4],[11.93,-13.91876,4.4],[11.98124,-13.97,4.4],[11.97107,-13.95477,4.4],[11.95899,-13.941,4.4],[12.01876,-13.83,4.4],[12.02893,-13.84523,4.4],[12.04101,-13.85899,4.4],[12.05477,-13.87107,4.4],[12.07,-13.88124,4.4],[12.00477,-13.79624,4.4],[12.01066,-13.81358,4.4],[12.0,-13.76,4.4],[12.0012,-13.77827,4.4],[12.12173,-13.8988,4.4],[12.08642,-13.88934,4.4],[12.10377,-13.89523,4.4],[12.14,-13.9,4.4],[13.46,-13.9,4.4],[13.47827,-13.8988,4.4],[13.49623,-13.89523,4.4],[13.51358,-13.88934,4.4],[13.53,-13.88124,4.4],[13.54523,-13.87107,4.4],[12.0,-12.44,4.4],[12.0012,-12.42173,4.4],[12.01066,-12.38642,4.4],[12.00477,-12.40377,4.4],[12.04101,-12.34101,4.4],[12.02893,-12.35477,4.4],[12.01876,-12.37,4.4],[12.07,-12.31876,4.4],[12.05477,-12.32893,4.4],[12.10377,-12.30477,4.4],[12.08642,-12.31066,4.4],[12.12173,-12.3012,4.4],[12.14,-12.3,4.4],[13.47827,-12.3012,4.4],[13.46,-12.3,4.4],[13.51358,-12.31066,4.4],[13.49623,-12.30477,4.4],[13.54523,-12.32893,4.4],[13.53,-12.31876,4.4],[13.559,-13.85899,4.4],[13.57107,-13.84523,4.4],[13.58124,-13.83,4.4],[13.58934,-13.81358,4.4],[13.59523,-13.79624,4.4],[13.5988,-13.77827,4.4],[13.6,-13.76,4.4],[13.6,-12.44,4.4],[13.5988,-12.42173,4.4],[13.59523,-12.40377,4.4],[13.58934,-12.38642,4.4],[13.58124,-12.37,4.4],[13.57107,-12.35477,4.4],[13.559,-12.34101,4.4],[12.15,-6.5,4.4],[13.29831,-7.00169,4.4],[13.29831,-5.99831,4.4],[13.8,-8.15,4.4],[14.30169,-7.00169,4.4],[14.30169,-5.99831,4.4],[15.45,-6.5,4.4],[13.8,-4.85,4.4],[13.39024,-0.25257,4.4],[13.41194,-0.29963,4.4],[13.49813,-0.42864,4.4],[13.53331,-0.46669,4.4],[13.43726,-0.34485,4.4],[13.46605,-0.38794,4.4],[13.35824,-0.15407,4.4],[13.34813,-0.10325,4.4],[13.3723,-0.20395,4.4],[13.34203,-0.05178,4.4],[13.34,0.0,4.4],[13.34203,0.05178,4.4],[13.34813,0.10325,4.4],[13.35824,0.15407,4.4],[13.3723,0.20395,4.4],[13.39024,0.25257,4.4],[13.41194,0.29963,4.4],[13.43726,0.34485,4.4],[13.46605,0.38794,4.4],[13.49813,0.42864,4.4],[13.53331,0.46669,4.4],[13.65515,-0.56274,4.4],[13.70037,-0.58806,4.4],[13.79605,-0.6277,4.4],[13.74743,-0.60976,4.4],[13.57136,-0.50187,4.4],[13.61206,-0.53395,4.4],[13.84593,-0.64176,4.4],[13.89675,-0.65187,4.4],[13.94822,-0.65797,4.4],[14.0,-0.66,4.4],[14.05178,-0.65797,4.4],[14.10325,-0.65187,4.4],[14.15407,-0.64176,4.4],[14.20395,-0.6277,4.4],[14.25257,-0.60976,4.4],[14.29963,-0.58806,4.4],[14.34485,-0.56274,4.4],[14.38794,-0.53395,4.4],[14.42864,-0.50187,4.4],[14.46669,-0.46669,4.4],[14.50187,-0.42864,4.4],[14.53395,-0.38794,4.4],[13.57136,0.50187,4.4],[13.61206,0.53395,4.4],[13.65515,0.56274,4.4],[13.70037,0.58806,4.4],[13.74743,0.60976,4.4],[13.79605,0.6277,4.4],[13.84593,0.64176,4.4],[13.89675,0.65187,4.4],[13.94822,0.65797,4.4],[14.0,0.66,4.4],[14.05178,0.65797,4.4],[14.10325,0.65187,4.4],[14.15407,0.64176,4.4],[14.20395,0.6277,4.4],[14.25257,0.60976,4.4],[14.29963,0.58806,4.4],[14.34485,0.56274,4.4],[14.38794,0.53395,4.4],[14.42864,0.50187,4.4],[14.46669,0.46669,4.4],[14.50187,0.42864,4.4],[14.53395,0.38794,4.4],[14.56274,-0.34485,4.4],[14.58806,-0.29963,4.4],[14.60976,-0.25257,4.4],[14.6277,-0.20395,4.4],[14.64176,-0.15407,4.4],[14.65187,-0.10325,4.4],[14.65797,-0.05178,4.4],[14.65797,0.05178,4.4],[14.66,0.0,4.4],[14.65187,0.10325,4.4],[14.6277,0.20395,4.4],[14.64176,0.15407,4.4],[14.56274,0.34485,4.4],[14.58806,0.29963,4.4],[14.60976,0.25257,4.4],[0.66,12.3,4.0],[0.67827,12.3012,4.0],[0.69623,12.30477,4.0],[0.71358,12.31066,4.0],[0.73,12.31876,4.0],[0.74523,12.32893,4.0],[0.75899,12.34101,4.0],[0.77107,12.35477,4.0],[0.78124,12.37,4.0],[0.78934,12.38642,4.0],[0.79523,12.40377,4.0],[0.7988,12.42173,4.0],[0.8,12.44,4.0],[0.8,13.76,4.0],[0.7988,13.77827,4.0],[0.79523,13.79624,4.0],[2.41066,12.38642,4.0],[2.41876,12.37,4.0],[2.4012,12.42173,4.0],[2.40477,12.40377,4.0],[2.441,12.34101,4.0],[2.45477,12.32893,4.0],[2.47,12.31876,4.0],[2.42893,12.35477,4.0],[2.4,12.44,4.0],[2.48642,12.31066,4.0],[2.50377,12.30477,4.0],[2.52173,12.3012,4.0],[2.54,12.3,4.0],[2.4,13.76,4.0],[2.40477,13.79624,4.0],[2.4012,13.77827,4.0],[3.86,12.3,4.0],[3.87827,12.3012,4.0],[3.89623,12.30477,4.0],[3.91358,12.31066,4.0],[3.93,12.31876,4.0],[3.94523,12.32893,4.0],[3.95899,12.34101,4.0],[3.97107,12.35477,4.0],[3.98124,12.37,4.0],[3.98934,12.38642,4.0],[3.99523,12.40377,4.0],[3.9988,12.42173,4.0],[4.0,12.44,4.0],[4.0,13.76,4.0],[3.9988,13.77827,4.0],[3.99523,13.79624,4.0],[5.61066,12.38642,4.0],[5.6012,12.42173,4.0],[5.60477,12.40377,4.0],[5.64101,12.34101,4.0],[5.65477,12.32893,4.0],[5.67,12.31876,4.0],[5.61876,12.37,4.0],[5.62893,12.35477,4.0],[5.6,12.44,4.0],[5.6,13.76,4.0],[5.60477,13.79624,4.0],[5.6012,13.77827,4.0],[5.68642,12.31066,4.0],[5.70377,12.30477,4.0],[5.72173,12.3012,4.0],[5.74,12.3,4.0],[7.06,12.3,4.0],[7.07827,12.3012,4.0],[7.09623,12.30477,4.0],[7.11358,12.31066,4.0],[7.13,12.31876,4.0],[7.14523,12.32893,4.0],[7.159,12.34101,4.0],[7.17107,12.35477,4.0],[7.18124,12.37,4.0],[7.18934,12.38642,4.0],[7.19523,12.40377,4.0],[7.1988,12.42173,4.0],[7.2,12.44,4.0],[7.2,13.76,4.0],[7.1988,13.77827,4.0],[7.19523,13.79624,4.0],[0.66,13.9,4.0],[0.69623,13.89523,4.0],[0.67827,13.8988,4.0],[0.75899,13.85899,4.0],[0.74523,13.87107,4.0],[0.71358,13.88934,4.0],[0.73,13.88124,4.0],[0.78934,13.81358,4.0],[0.78124,13.83,4.0],[0.77107,13.84523,4.0],[0.82893,13.95477,4.0],[0.84101,13.941,4.0],[0.85477,13.92893,4.0],[0.87,13.91876,4.0],[0.81066,13.98642,4.0],[0.81876,13.97,4.0],[0.8012,14.02173,4.0],[0.80477,14.00377,4.0],[0.8,14.04,4.0],[0.88642,13.91066,4.0],[0.90377,13.90477,4.0],[0.92173,13.9012,4.0],[0.94,13.9,4.0],[0.8,15.36,4.0],[0.80477,15.39623,4.0],[0.8012,15.37827,4.0],[0.81876,15.43,4.0],[0.81066,15.41358,4.0],[0.84101,15.45899,4.0],[0.82893,15.44523,4.0],[0.87,15.48124,4.0],[0.85477,15.47107,4.0],[0.90377,15.49523,4.0],[0.88642,15.48934,4.0],[0.94,15.5,4.0],[0.92173,15.4988,4.0],[2.26,13.9,4.0],[2.27827,13.9012,4.0],[2.29623,13.90477,4.0],[2.31358,13.91066,4.0],[2.33,13.91876,4.0],[2.34523,13.92893,4.0],[2.41876,13.83,4.0],[2.41066,13.81358,4.0],[2.35899,13.941,4.0],[2.37107,13.95477,4.0],[2.441,13.85899,4.0],[2.42893,13.84523,4.0],[2.45477,13.87107,4.0],[2.47,13.88124,4.0],[2.38124,13.97,4.0],[2.38934,13.98642,4.0],[2.39523,14.00377,4.0],[2.3988,14.02173,4.0],[2.4,14.04,4.0],[2.50377,13.89523,4.0],[2.48642,13.88934,4.0],[2.54,13.9,4.0],[2.52173,13.8988,4.0],[2.34523,15.47107,4.0],[2.33,15.48124,4.0],[2.26,15.5,4.0],[2.29623,15.49523,4.0],[2.27827,15.4988,4.0],[2.31358,15.48934,4.0],[2.4,15.36,4.0],[2.3988,15.37827,4.0],[2.39523,15.39623,4.0],[2.38124,15.43,4.0],[2.37107,15.44523,4.0],[2.35899,15.45899,4.0],[2.38934,15.41358,4.0],[3.86,13.9,4.0],[3.87827,13.8988,4.0],[3.94523,13.87107,4.0],[3.91358,13.88934,4.0],[3.89623,13.89523,4.0],[3.93,13.88124,4.0],[3.98124,13.83,4.0],[3.97107,13.84523,4.0],[3.95899,13.85899,4.0],[3.98934,13.81358,4.0],[4.02893,13.95477,4.0],[4.04101,13.941,4.0],[4.05477,13.92893,4.0],[4.07,13.91876,4.0],[4.01066,13.98642,4.0],[4.01876,13.97,4.0],[4.0012,14.02173,4.0],[4.00477,14.00377,4.0],[4.0,14.04,4.0],[4.08642,13.91066,4.0],[4.10377,13.90477,4.0],[4.12173,13.9012,4.0],[4.14,13.9,4.0],[4.0,15.36,4.0],[4.00477,15.39623,4.0],[4.0012,15.37827,4.0],[4.01876,15.43,4.0],[4.01066,15.41358,4.0],[4.04101,15.45899,4.0],[4.02893,15.44523,4.0],[4.07,15.48124,4.0],[4.05477,15.47107,4.0],[4.10377,15.49523,4.0],[4.08642,15.48934,4.0],[4.14,15.5,4.0],[4.12173,15.4988,4.0],[5.46,13.9,4.0],[5.47827,13.9012,4.0],[5.49623,13.90477,4.0],[5.51358,13.91066,4.0],[5.53,13.91876,4.0],[5.54523,13.92893,4.0],[5.61066,13.81358,4.0],[5.55899,13.941,4.0],[5.57107,13.95477,4.0],[5.61876,13.83,4.0],[5.64101,13.85899,4.0],[5.62893,13.84523,4.0],[5.65477,13.87107,4.0],[5.67,13.88124,4.0],[5.58124,13.97,4.0],[5.58934,13.98642,4.0],[5.59523,14.00377,4.0],[5.5988,14.02173,4.0],[5.6,14.04,4.0],[5.54523,15.47107,4.0],[5.53,15.48124,4.0],[5.46,15.5,4.0],[5.47827,15.4988,4.0],[5.51358,15.48934,4.0],[5.49623,15.49523,4.0],[5.6,15.36,4.0],[5.5988,15.37827,4.0],[5.59523,15.39623,4.0],[5.58124,15.43,4.0],[5.57107,15.44523,4.0],[5.55899,15.45899,4.0],[5.58934,15.41358,4.0],[5.70377,13.89523,4.0],[5.68642,13.88934,4.0],[5.74,13.9,4.0],[5.72173,13.8988,4.0],[7.06,13.9,4.0],[7.07827,13.8988,4.0],[7.14523,13.87107,4.0],[7.11358,13.88934,4.0],[7.09623,13.89523,4.0],[7.13,13.88124,4.0],[7.18124,13.83,4.0],[7.17107,13.84523,4.0],[7.159,13.85899,4.0],[7.18934,13.81358,4.0],[7.22893,13.95477,4.0],[7.241,13.941,4.0],[7.25477,13.92893,4.0],[7.27,13.91876,4.0],[7.21066,13.98642,4.0],[7.2012,14.02173,4.0],[7.20477,14.00377,4.0],[7.2,14.04,4.0],[7.21876,13.97,4.0],[7.28642,13.91066,4.0],[7.30377,13.90477,4.0],[7.32173,13.9012,4.0],[7.34,13.9,4.0],[7.2,15.36,4.0],[7.20477,15.39623,4.0],[7.2012,15.37827,4.0],[7.21066,15.41358,4.0],[7.21876,15.43,4.0],[7.241,15.45899,4.0],[7.22893,15.44523,4.0],[7.27,15.48124,4.0],[7.25477,15.47107,4.0],[7.30377,15.49523,4.0],[7.28642,15.48934,4.0],[7.32173,15.4988,4.0],[7.34,15.5,4.0],[11.28,6.6,4.0],[8.81066,12.38642,4.0],[8.8012,12.42173,4.0],[8.80477,12.40377,4.0],[8.84101,12.34101,4.0],[8.85477,12.32893,4.0],[8.87,12.31876,4.0],[8.81876,12.37,4.0],[8.82893,12.35477,4.0],[8.8,12.44,4.0],[8.88642,12.31066,4.0],[8.90377,12.30477,4.0],[8.92173,12.3012,4.0],[8.94,12.3,4.0],[8.8,13.76,4.0],[8.80477,13.79624,4.0],[8.8012,13.77827,4.0],[10.26,12.3,4.0],[10.27827,12.3012,4.0],[10.29624,12.30477,4.0],[10.31358,12.31066,4.0],[10.33,12.31876,4.0],[10.34523,12.32893,4.0],[10.35899,12.34101,4.0],[10.37107,12.35477,4.0],[10.38124,12.37,4.0],[10.38934,12.38642,4.0],[10.39523,12.40377,4.0],[10.3988,12.42173,4.0],[10.4,12.44,4.0],[10.4,13.76,4.0],[10.3988,13.77827,4.0],[10.39523,13.79624,4.0],[13.4,4.48,4.0],[12.7554,5.9554,4.0],[12.7554,7.2446,4.0],[13.4,8.72,4.0],[14.0446,5.9554,4.0],[14.0446,7.2446,4.0],[15.52,6.6,4.0],[12.01066,12.38642,4.0],[12.0012,12.42173,4.0],[12.00477,12.40377,4.0],[12.04101,12.34101,4.0],[12.05477,12.32893,4.0],[12.07,12.31876,4.0],[12.01876,12.37,4.0],[12.02893,12.35477,4.0],[12.0,12.44,4.0],[12.08642,12.31066,4.0],[12.10377,12.30477,4.0],[12.12173,12.3012,4.0],[12.14,12.3,4.0],[12.0,13.76,4.0],[12.00477,13.79624,4.0],[12.0012,13.77827,4.0],[13.46,12.3,4.0],[13.47827,12.3012,4.0],[13.49623,12.30477,4.0],[13.51358,12.31066,4.0],[13.53,12.31876,4.0],[13.54523,12.32893,4.0],[13.559,12.34101,4.0],[13.57107,12.35477,4.0],[13.58124,12.37,4.0],[13.58934,12.38642,4.0],[13.59523,12.40377,4.0],[13.5988,12.42173,4.0],[13.6,12.44,4.0],[13.6,13.76,4.0],[13.5988,13.77827,4.0],[13.59523,13.79624,4.0],[8.66,13.9,4.0],[8.67827,13.9012,4.0],[8.69623,13.90477,4.0],[8.71358,13.91066,4.0],[8.73,13.91876,4.0],[8.74523,13.92893,4.0],[8.81066,13.81358,4.0],[8.759,13.941,4.0],[8.77107,13.95477,4.0],[8.81876,13.83,4.0],[8.84101,13.85899,4.0],[8.82893,13.84523,4.0],[8.85477,13.87107,4.0],[8.87,13.88124,4.0],[8.78124,13.97,4.0],[8.78934,13.98642,4.0],[8.79523,14.00377,4.0],[8.7988,14.02173,4.0],[8.8,14.04,4.0],[8.90377,13.89523,4.0],[8.88642,13.88934,4.0],[8.92173,13.8988,4.0],[8.94,13.9,4.0],[8.74523,15.47107,4.0],[8.73,15.48124,4.0],[8.66,15.5,4.0],[8.67827,15.4988,4.0],[8.71358,15.48934,4.0],[8.69623,15.49523,4.0],[8.8,15.36,4.0],[8.7988,15.37827,4.0],[8.79523,15.39623,4.0],[8.78124,15.43,4.0],[8.77107,15.44523,4.0],[8.759,15.45899,4.0],[8.78934,15.41358,4.0],[10.26,13.9,4.0],[10.27827,13.8988,4.0],[10.34523,13.87107,4.0],[10.31358,13.88934,4.0],[10.29624,13.89523,4.0],[10.33,13.88124,4.0],[10.38124,13.83,4.0],[10.37107,13.84523,4.0],[10.35899,13.85899,4.0],[10.38934,13.81358,4.0],[10.42893,13.95477,4.0],[10.441,13.941,4.0],[10.45477,13.92893,4.0],[10.47,13.91876,4.0],[10.41066,13.98642,4.0],[10.4012,14.02173,4.0],[10.40477,14.00377,4.0],[10.4,14.04,4.0],[10.41876,13.97,4.0],[10.48642,13.91066,4.0],[10.50377,13.90477,4.0],[10.52173,13.9012,4.0],[10.54,13.9,4.0],[10.4,15.36,4.0],[10.40477,15.39623,4.0],[10.4012,15.37827,4.0],[10.41066,15.41358,4.0],[10.41876,15.43,4.0],[10.441,15.45899,4.0],[10.42893,15.44523,4.0],[10.47,15.48124,4.0],[10.45477,15.47107,4.0],[10.50377,15.49523,4.0],[10.48642,15.48934,4.0],[10.52173,15.4988,4.0],[10.54,15.5,4.0],[11.86,13.9,4.0],[11.87827,13.9012,4.0],[11.89623,13.90477,4.0],[11.91358,13.91066,4.0],[11.93,13.91876,4.0],[11.94523,13.92893,4.0],[12.01066,13.81358,4.0],[11.95899,13.941,4.0],[11.97107,13.95477,4.0],[12.01876,13.83,4.0],[12.04101,13.85899,4.0],[12.02893,13.84523,4.0],[12.05477,13.87107,4.0],[12.07,13.88124,4.0],[11.98124,13.97,4.0],[11.98934,13.98642,4.0],[11.99523,14.00377,4.0],[11.9988,14.02173,4.0],[12.0,14.04,4.0],[12.10377,13.89523,4.0],[12.08642,13.88934,4.0],[12.12173,13.8988,4.0],[12.14,13.9,4.0],[11.94523,15.47107,4.0],[11.93,15.48124,4.0],[11.86,15.5,4.0],[11.87827,15.4988,4.0],[11.91358,15.48934,4.0],[11.89623,15.49523,4.0],[12.0,15.36,4.0],[11.9988,15.37827,4.0],[11.99523,15.39623,4.0],[11.98124,15.43,4.0],[11.97107,15.44523,4.0],[11.95899,15.45899,4.0],[11.98934,15.41358,4.0],[13.47827,13.8988,4.0],[13.46,13.9,4.0],[13.54523,13.87107,4.0],[13.51358,13.88934,4.0],[13.49623,13.89523,4.0],[13.53,13.88124,4.0],[13.58124,13.83,4.0],[13.57107,13.84523,4.0],[13.559,13.85899,4.0],[13.58934,13.81358,4.0],[0.66,12.3,4.4],[0.67827,12.3012,4.4],[0.69623,12.30477,4.4],[0.71358,12.31066,4.4],[0.73,12.31876,4.4],[0.74523,12.32893,4.4],[0.75899,12.34101,4.4],[0.77107,12.35477,4.4],[0.78124,12.37,4.4],[0.78934,12.38642,4.4],[0.79523,12.40377,4.4],[0.7988,12.42173,4.4],[0.8,12.44,4.4],[0.8,13.76,4.4],[0.7988,13.77827,4.4],[0.79523,13.79624,4.4],[2.41066,12.38642,4.4],[2.41876,12.37,4.4],[2.4012,12.42173,4.4],[2.40477,12.40377,4.4],[2.441,12.34101,4.4],[2.45477,12.32893,4.4],[2.47,12.31876,4.4],[2.42893,12.35477,4.4],[2.4,12.44,4.4],[2.48642,12.31066,4.4],[2.50377,12.30477,4.4],[2.52173,12.3012,4.4],[2.54,12.3,4.4],[2.4,13.76,4.4],[2.40477,13.79624,4.4],[2.4012,13.77827,4.4],[3.86,12.3,4.4],[3.87827,12.3012,4.4],[3.89623,12.30477,4.4],[3.91358,12.31066,4.4],[3.93,12.31876,4.4],[3.94523,12.32893,4.4],[3.95899,12.34101,4.4],[3.97107,12.35477,4.4],[3.98124,12.37,4.4],[3.98934,12.38642,4.4],[3.99523,12.40377,4.4],[3.9988,12.42173,4.4],[4.0,12.44,4.4],[4.0,13.76,4.4],[3.9988,13.77827,4.4],[3.99523,13.79624,4.4],[5.61066,12.38642,4.4],[5.6012,12.42173,4.4],[5.60477,12.40377,4.4],[5.64101,12.34101,4.4],[5.65477,12.32893,4.4],[5.67,12.31876,4.4],[5.61876,12.37,4.4],[5.62893,12.35477,4.4],[5.6,12.44,4.4],[5.6,13.76,4.4],[5.60477,13.79624,4.4],[5.6012,13.77827,4.4],[5.68642,12.31066,4.4],[5.70377,12.30477,4.4],[5.72173,12.3012,4.4],[5.74,12.3,4.4],[7.06,12.3,4.4],[7.07827,12.3012,4.4],[7.09623,12.30477,4.4],[7.11358,12.31066,4.4],[7.13,12.31876,4.4],[7.14523,12.32893,4.4],[7.159,12.34101,4.4],[7.17107,12.35477,4.4],[7.18124,12.37,4.4],[7.18934,12.38642,4.4],[7.19523,12.40377,4.4],[7.1988,12.42173,4.4],[7.2,12.44,4.4],[7.2,13.76,4.4],[7.1988,13.77827,4.4],[7.19523,13.79624,4.4],[0.66,13.9,4.4],[0.69623,13.89523,4.4],[0.67827,13.8988,4.4],[0.75899,13.85899,4.4],[0.74523,13.87107,4.4],[0.71358,13.88934,4.4],[0.73,13.88124,4.4],[0.78934,13.81358,4.4],[0.78124,13.83,4.4],[0.77107,13.84523,4.4],[0.82893,13.95477,4.4],[0.84101,13.941,4.4],[0.85477,13.92893,4.4],[0.87,13.91876,4.4],[0.81066,13.98642,4.4],[0.81876,13.97,4.4],[0.8012,14.02173,4.4],[0.80477,14.00377,4.4],[0.8,14.04,4.4],[0.88642,13.91066,4.4],[0.90377,13.90477,4.4],[0.92173,13.9012,4.4],[0.94,13.9,4.4],[0.8,15.36,4.4],[0.80477,15.39623,4.4],[0.8012,15.37827,4.4],[0.81876,15.43,4.4],[0.81066,15.41358,4.4],[0.84101,15.45899,4.4],[0.82893,15.44523,4.4],[0.87,15.48124,4.4],[0.85477,15.47107,4.4],[0.90377,15.49523,4.4],[0.88642,15.48934,4.4],[0.94,15.5,4.4],[0.92173,15.4988,4.4],[2.26,13.9,4.4],[2.27827,13.9012,4.4],[2.29623,13.90477,4.4],[2.31358,13.91066,4.4],[2.33,13.91876,4.4],[2.34523,13.92893,4.4],[2.41876,13.83,4.4],[2.41066,13.81358,4.4],[2.35899,13.941,4.4],[2.37107,13.95477,4.4],[2.441,13.85899,4.4],[2.42893,13.84523,4.4],[2.45477,13.87107,4.4],[2.47,13.88124,4.4],[2.38124,13.97,4.4],[2.38934,13.98642,4.4],[2.39523,14.00377,4.4],[2.3988,14.02173,4.4],[2.4,14.04,4.4],[2.50377,13.89523,4.4],[2.48642,13.88934,4.4],[2.54,13.9,4.4],[2.52173,13.8988,4.4],[2.34523,15.47107,4.4],[2.33,15.48124,4.4],[2.26,15.5,4.4],[2.29623,15.49523,4.4],[2.27827,15.4988,4.4],[2.31358,15.48934,4.4],[2.4,15.36,4.4],[2.3988,15.37827,4.4],[2.39523,15.39623,4.4],[2.38124,15.43,4.4],[2.37107,15.44523,4.4],[2.35899,15.45899,4.4],[2.38934,15.41358,4.4],[3.86,13.9,4.4],[3.87827,13.8988,4.4],[3.94523,13.87107,4.4],[3.91358,13.88934,4.4],[3.89623,13.89523,4.4],[3.93,13.88124,4.4],[3.98124,13.83,4.4],[3.97107,13.84523,4.4],[3.95899,13.85899,4.4],[3.98934,13.81358,4.4],[4.02893,13.95477,4.4],[4.04101,13.941,4.4],[4.05477,13.92893,4.4],[4.07,13.91876,4.4],[4.01066,13.98642,4.4],[4.01876,13.97,4.4],[4.0012,14.02173,4.4],[4.00477,14.00377,4.4],[4.0,14.04,4.4],[4.08642,13.91066,4.4],[4.10377,13.90477,4.4],[4.12173,13.9012,4.4],[4.14,13.9,4.4],[4.0,15.36,4.4],[4.00477,15.39623,4.4],[4.0012,15.37827,4.4],[4.01876,15.43,4.4],[4.01066,15.41358,4.4],[4.04101,15.45899,4.4],[4.02893,15.44523,4.4],[4.07,15.48124,4.4],[4.05477,15.47107,4.4],[4.10377,15.49523,4.4],[4.08642,15.48934,4.4],[4.14,15.5,4.4],[4.12173,15.4988,4.4],[5.46,13.9,4.4],[5.47827,13.9012,4.4],[5.49623,13.90477,4.4],[5.51358,13.91066,4.4],[5.53,13.91876,4.4],[5.54523,13.92893,4.4],[5.61066,13.81358,4.4],[5.55899,13.941,4.4],[5.57107,13.95477,4.4],[5.61876,13.83,4.4],[5.64101,13.85899,4.4],[5.62893,13.84523,4.4],[5.65477,13.87107,4.4],[5.67,13.88124,4.4],[5.58124,13.97,4.4],[5.58934,13.98642,4.4],[5.59523,14.00377,4.4],[5.5988,14.02173,4.4],[5.6,14.04,4.4],[5.54523,15.47107,4.4],[5.53,15.48124,4.4],[5.46,15.5,4.4],[5.47827,15.4988,4.4],[5.51358,15.48934,4.4],[5.49623,15.49523,4.4],[5.6,15.36,4.4],[5.5988,15.37827,4.4],[5.59523,15.39623,4.4],[5.58124,15.43,4.4],[5.57107,15.44523,4.4],[5.55899,15.45899,4.4],[5.58934,15.41358,4.4],[5.70377,13.89523,4.4],[5.68642,13.88934,4.4],[5.74,13.9,4.4],[5.72173,13.8988,4.4],[7.06,13.9,4.4],[7.07827,13.8988,4.4],[7.14523,13.87107,4.4],[7.11358,13.88934,4.4],[7.09623,13.89523,4.4],[7.13,13.88124,4.4],[7.18124,13.83,4.4],[7.17107,13.84523,4.4],[7.159,13.85899,4.4],[7.18934,13.81358,4.4],[7.22893,13.95477,4.4],[7.241,13.941,4.4],[7.25477,13.92893,4.4],[7.27,13.91876,4.4],[7.21066,13.98642,4.4],[7.2012,14.02173,4.4],[7.20477,14.00377,4.4],[7.2,14.04,4.4],[7.21876,13.97,4.4],[7.28642,13.91066,4.4],[7.30377,13.90477,4.4],[7.32173,13.9012,4.4],[7.34,13.9,4.4],[7.2,15.36,4.4],[7.20477,15.39623,4.4],[7.2012,15.37827,4.4],[7.21066,15.41358,4.4],[7.21876,15.43,4.4],[7.241,15.45899,4.4],[7.22893,15.44523,4.4],[7.27,15.48124,4.4],[7.25477,15.47107,4.4],[7.30377,15.49523,4.4],[7.28642,15.48934,4.4],[7.32173,15.4988,4.4],[7.34,15.5,4.4],[11.28,6.6,4.4],[8.81066,12.38642,4.4],[8.8012,12.42173,4.4],[8.80477,12.40377,4.4],[8.84101,12.34101,4.4],[8.85477,12.32893,4.4],[8.87,12.31876,4.4],[8.81876,12.37,4.4],[8.82893,12.35477,4.4],[8.8,12.44,4.4],[8.88642,12.31066,4.4],[8.90377,12.30477,4.4],[8.92173,12.3012,4.4],[8.94,12.3,4.4],[8.8,13.76,4.4],[8.80477,13.79624,4.4],[8.8012,13.77827,4.4],[10.26,12.3,4.4],[10.27827,12.3012,4.4],[10.29624,12.30477,4.4],[10.31358,12.31066,4.4],[10.33,12.31876,4.4],[10.34523,12.32893,4.4],[10.35899,12.34101,4.4],[10.37107,12.35477,4.4],[10.38124,12.37,4.4],[10.38934,12.38642,4.4],[10.39523,12.40377,4.4],[10.3988,12.42173,4.4],[10.4,12.44,4.4],[10.4,13.76,4.4],[10.3988,13.77827,4.4],[10.39523,13.79624,4.4],[13.4,4.48,4.4],[12.7554,5.9554,4.4],[12.7554,7.2446,4.4],[13.4,8.72,4.4],[14.0446,5.9554,4.4],[14.0446,7.2446,4.4],[15.52,6.6,4.4],[12.01066,12.38642,4.4],[12.0012,12.42173,4.4],[12.00477,12.40377,4.4],[12.04101,12.34101,4.4],[12.05477,12.32893,4.4],[12.07,12.31876,4.4],[12.01876,12.37,4.4],[12.02893,12.35477,4.4],[12.0,12.44,4.4],[12.08642,12.31066,4.4],[12.10377,12.30477,4.4],[12.12173,12.3012,4.4],[12.14,12.3,4.4],[12.0,13.76,4.4],[12.00477,13.79624,4.4],[12.0012,13.77827,4.4],[13.46,12.3,4.4],[13.47827,12.3012,4.4],[13.49623,12.30477,4.4],[13.51358,12.31066,4.4],[13.53,12.31876,4.4],[13.54523,12.32893,4.4],[13.559,12.34101,4.4],[13.57107,12.35477,4.4],[13.58124,12.37,4.4],[13.58934,12.38642,4.4],[13.59523,12.40377,4.4],[13.5988,12.42173,4.4],[13.6,12.44,4.4],[13.6,13.76,4.4],[13.5988,13.77827,4.4],[13.59523,13.79624,4.4],[8.66,13.9,4.4],[8.67827,13.9012,4.4],[8.69623,13.90477,4.4],[8.71358,13.91066,4.4],[8.73,13.91876,4.4],[8.74523,13.92893,4.4],[8.81066,13.81358,4.4],[8.759,13.941,4.4],[8.77107,13.95477,4.4],[8.81876,13.83,4.4],[8.84101,13.85899,4.4],[8.82893,13.84523,4.4],[8.85477,13.87107,4.4],[8.87,13.88124,4.4],[8.78124,13.97,4.4],[8.78934,13.98642,4.4],[8.79523,14.00377,4.4],[8.7988,14.02173,4.4],[8.8,14.04,4.4],[8.90377,13.89523,4.4],[8.88642,13.88934,4.4],[8.92173,13.8988,4.4],[8.94,13.9,4.4],[8.74523,15.47107,4.4],[8.73,15.48124,4.4],[8.66,15.5,4.4],[8.67827,15.4988,4.4],[8.71358,15.48934,4.4],[8.69623,15.49523,4.4],[8.8,15.36,4.4],[8.7988,15.37827,4.4],[8.79523,15.39623,4.4],[8.78124,15.43,4.4],[8.77107,15.44523,4.4],[8.759,15.45899,4.4],[8.78934,15.41358,4.4],[10.26,13.9,4.4],[10.27827,13.8988,4.4],[10.34523,13.87107,4.4],[10.31358,13.88934,4.4],[10.29624,13.89523,4.4],[10.33,13.88124,4.4],[10.38124,13.83,4.4],[10.37107,13.84523,4.4],[10.35899,13.85899,4.4],[10.38934,13.81358,4.4],[10.42893,13.95477,4.4],[10.441,13.941,4.4],[10.45477,13.92893,4.4],[10.47,13.91876,4.4],[10.41066,13.98642,4.4],[10.4012,14.02173,4.4],[10.40477,14.00377,4.4],[10.4,14.04,4.4],[10.41876,13.97,4.4],[10.48642,13.91066,4.4],[10.50377,13.90477,4.4],[10.52173,13.9012,4.4],[10.54,13.9,4.4],[10.4,15.36,4.4],[10.40477,15.39623,4.4],[10.4012,15.37827,4.4],[10.41066,15.41358,4.4],[10.41876,15.43,4.4],[10.441,15.45899,4.4],[10.42893,15.44523,4.4],[10.47,15.48124,4.4],[10.45477,15.47107,4.4],[10.50377,15.49523,4.4],[10.48642,15.48934,4.4],[10.52173,15.4988,4.4],[10.54,15.5,4.4],[11.86,13.9,4.4],[11.87827,13.9012,4.4],[11.89623,13.90477,4.4],[11.91358,13.91066,4.4],[11.93,13.91876,4.4],[11.94523,13.92893,4.4],[12.01066,13.81358,4.4],[11.95899,13.941,4.4],[11.97107,13.95477,4.4],[12.01876,13.83,4.4],[12.04101,13.85899,4.4],[12.02893,13.84523,4.4],[12.05477,13.87107,4.4],[12.07,13.88124,4.4],[11.98124,13.97,4.4],[11.98934,13.98642,4.4],[11.99523,14.00377,4.4],[11.9988,14.02173,4.4],[12.0,14.04,4.4],[12.10377,13.89523,4.4],[12.08642,13.88934,4.4],[12.12173,13.8988,4.4],[12.14,13.9,4.4],[11.94523,15.47107,4.4],[11.93,15.48124,4.4],[11.86,15.5,4.4],[11.87827,15.4988,4.4],[11.91358,15.48934,4.4],[11.89623,15.49523,4.4],[12.0,15.36,4.4],[11.9988,15.37827,4.4],[11.99523,15.39623,4.4],[11.98124,15.43,4.4],[11.97107,15.44523,4.4],[11.95899,15.45899,4.4],[11.98934,15.41358,4.4],[13.47827,13.8988,4.4],[13.46,13.9,4.4],[13.54523,13.87107,4.4],[13.51358,13.88934,4.4],[13.49623,13.89523,4.4],[13.53,13.88124,4.4],[13.58124,13.83,4.4],[13.57107,13.84523,4.4],[13.559,13.85899,4.4],[13.58934,13.81358,4.4]],[[1,3,4],[0,3,2],[0,4,3],[0,8,4],[4,12,5],[4,8,11],[0,7,6],[0,6,8],[6,9,8],[8,20,11],[10,12,11],[4,11,12],[11,20,75],[11,75,13],[13,15,14],[13,17,15],[15,17,16],[13,66,17],[17,19,18],[17,66,19],[13,75,66],[20,21,23],[22,24,23],[20,23,24],[24,26,25],[24,25,29],[20,24,31],[25,27,29],[28,30,29],[24,29,31],[29,30,31],[30,32,31],[20,31,33],[20,33,75],[33,120,75],[33,35,34],[33,34,36],[33,36,120],[34,37,36],[36,38,122],[36,39,38],[0,2,452],[1,455,3],[2,3,454],[1,4,453],[4,5,456],[6,461,9],[6,7,458],[0,459,7],[8,9,460],[10,11,462],[5,12,457],[10,464,12],[11,13,463],[13,14,465],[14,15,466],[15,16,467],[16,17,468],[17,18,469],[18,19,470],[19,65,471],[8,472,20],[20,473,21],[21,475,23],[22,476,24],[22,23,474],[24,478,26],[25,26,477],[25,479,27],[28,29,480],[27,481,29],[30,484,32],[28,482,30],[31,32,483],[31,485,33],[33,487,35],[34,35,486],[36,37,488],[34,489,37],[38,39,490],[36,491,39],[40,42,41],[41,44,43],[41,45,44],[41,42,45],[44,45,46],[40,41,492],[41,43,493],[40,494,42],[43,44,495],[44,46,496],[45,498,46],[47,49,48],[47,48,50],[48,51,50],[52,54,55],[47,54,53],[47,55,54],[47,50,55],[55,57,56],[50,59,55],[55,59,57],[57,59,58],[50,60,59],[59,60,91],[60,61,63],[62,64,63],[60,63,64],[19,66,65],[64,68,67],[64,67,71],[60,64,77],[67,69,71],[70,76,71],[64,71,77],[66,73,72],[66,75,73],[73,75,74],[71,76,77],[76,78,77],[60,77,96],[59,91,79],[60,96,91],[79,81,80],[79,83,81],[81,83,82],[79,87,83],[83,85,84],[83,87,85],[79,91,87],[85,87,86],[87,89,88],[87,91,89],[89,91,90],[91,96,94],[92,103,93],[92,94,103],[94,99,103],[92,95,94],[96,98,97],[96,97,99],[94,96,99],[97,100,99],[99,101,103],[99,102,101],[101,104,103],[106,108,109],[105,108,107],[105,109,108],[105,113,109],[109,117,110],[109,113,116],[105,112,111],[105,111,113],[111,114,113],[115,117,116],[109,116,117],[113,124,116],[118,122,119],[118,120,122],[36,122,120],[118,121,120],[38,123,122],[124,125,127],[126,128,127],[124,127,128],[128,130,129],[128,129,133],[124,128,135],[129,131,133],[132,134,133],[128,133,135],[133,134,135],[134,136,135],[116,124,172],[116,172,150],[137,139,138],[137,138,140],[138,141,140],[142,144,145],[137,144,143],[137,145,144],[137,140,145],[145,147,146],[140,149,145],[145,149,147],[147,149,148],[140,157,149],[149,157,284],[150,152,151],[150,154,152],[152,154,153],[150,163,154],[154,156,155],[154,163,156],[150,172,163],[157,158,160],[159,161,160],[157,160,161],[156,163,162],[161,165,164],[161,164,168],[157,161,174],[164,166,168],[167,173,168],[161,168,174],[163,170,169],[163,172,170],[170,172,171],[168,173,174],[173,175,174],[157,174,284],[124,135,176],[124,176,172],[172,176,184],[176,178,177],[176,177,179],[176,179,184],[177,180,179],[179,181,187],[179,182,181],[183,186,187],[184,187,186],[179,187,184],[184,186,185],[181,188,187],[47,53,499],[48,49,500],[47,501,49],[50,51,502],[48,503,51],[52,506,54],[53,54,505],[52,55,504],[55,56,507],[56,57,508],[57,58,509],[58,59,510],[50,512,60],[59,79,511],[60,513,61],[62,516,64],[62,63,514],[61,515,63],[64,520,68],[65,66,517],[66,72,518],[67,68,519],[67,521,69],[70,71,522],[69,523,71],[72,73,524],[73,74,525],[74,75,526],[76,530,78],[70,528,76],[77,78,529],[75,120,527],[79,80,531],[80,81,532],[81,82,533],[82,83,534],[83,84,535],[84,85,536],[85,86,537],[86,87,538],[87,88,539],[88,89,540],[89,90,541],[90,91,542],[91,94,543],[77,548,96],[92,93,544],[93,103,545],[94,95,546],[92,547,95],[96,550,98],[97,98,549],[99,100,551],[97,552,100],[101,102,553],[99,554,102],[103,104,555],[101,556,104],[105,107,557],[106,560,108],[107,108,559],[106,109,558],[109,110,561],[111,566,114],[111,112,563],[105,564,112],[113,114,565],[115,116,567],[110,117,562],[115,569,117],[118,119,570],[119,122,571],[120,121,572],[118,573,121],[122,123,574],[38,575,123],[113,576,124],[124,577,125],[125,579,127],[126,580,128],[126,127,578],[128,582,130],[129,130,581],[129,583,131],[132,133,584],[131,585,133],[134,588,136],[132,586,134],[135,136,587],[116,150,568],[137,143,589],[138,139,590],[137,591,139],[140,141,592],[138,593,141],[142,596,144],[143,144,595],[142,145,594],[145,146,597],[146,147,598],[147,148,599],[148,149,600],[140,609,157],[149,270,601],[150,151,602],[151,152,603],[152,153,604],[153,154,605],[154,155,606],[155,156,607],[156,162,608],[157,610,158],[159,613,161],[159,160,611],[158,612,160],[161,617,165],[162,163,614],[163,169,615],[164,165,616],[164,618,166],[167,168,619],[166,620,168],[169,170,621],[170,171,622],[171,172,623],[173,627,175],[167,625,173],[174,175,626],[172,184,624],[135,628,176],[176,630,178],[177,178,629],[179,180,631],[177,632,180],[181,182,633],[179,634,182],[183,638,186],[183,187,635],[184,185,636],[185,186,637],[187,188,639],[181,640,188],[0,452,459],[2,454,452],[1,453,455],[3,455,454],[4,456,453],[5,457,456],[6,458,461],[7,459,458],[9,461,460],[8,460,472],[10,462,464],[11,463,462],[12,464,457],[13,465,463],[14,466,465],[15,467,466],[16,468,467],[17,469,468],[18,470,469],[19,471,470],[20,472,473],[21,473,475],[22,474,476],[23,475,474],[24,476,478],[25,477,479],[26,478,477],[29,481,480],[27,479,481],[30,482,484],[28,480,482],[32,484,483],[31,483,485],[33,485,487],[34,486,489],[35,487,486],[36,488,491],[37,489,488],[38,490,575],[39,491,490],[40,492,494],[41,493,492],[43,495,493],[44,496,495],[46,498,496],[45,497,498],[47,499,501],[53,505,499],[48,500,503],[49,501,500],[51,503,502],[52,504,506],[54,506,505],[55,507,504],[56,508,507],[57,509,508],[58,510,509],[59,511,510],[50,502,512],[60,512,513],[61,513,515],[62,514,516],[63,515,514],[64,516,520],[65,517,471],[66,518,517],[67,519,521],[68,520,519],[71,523,522],[69,521,523],[72,524,518],[73,525,524],[74,526,525],[75,527,526],[76,528,530],[70,522,528],[78,530,529],[77,529,548],[79,531,511],[80,532,531],[81,533,532],[82,534,533],[83,535,534],[84,536,535],[85,537,536],[86,538,537],[87,539,538],[88,540,539],[89,541,540],[90,542,541],[91,543,542],[94,546,543],[93,545,544],[103,555,545],[95,547,546],[92,544,547],[96,548,550],[97,549,552],[98,550,549],[100,552,551],[101,553,556],[102,554,553],[99,551,554],[104,556,555],[105,557,564],[107,559,557],[106,558,560],[108,560,559],[109,561,558],[110,562,561],[111,563,566],[112,564,563],[114,566,565],[115,567,569],[116,568,567],[117,569,562],[113,565,576],[120,572,527],[118,570,573],[119,571,570],[122,574,571],[121,573,572],[123,575,574],[124,576,577],[125,577,579],[126,578,580],[127,579,578],[128,580,582],[129,581,583],[130,582,581],[133,585,584],[131,583,585],[134,586,588],[132,584,586],[136,588,587],[150,602,568],[137,589,591],[143,595,589],[138,590,593],[139,591,590],[141,593,592],[142,594,596],[144,596,595],[145,597,594],[146,598,597],[147,599,598],[148,600,599],[149,601,600],[140,592,609],[151,603,602],[152,604,603],[153,605,604],[154,606,605],[155,607,606],[156,608,607],[157,609,610],[158,610,612],[159,611,613],[160,612,611],[161,613,617],[162,614,608],[163,615,614],[164,616,618],[165,617,616],[168,620,619],[166,618,620],[169,621,615],[170,622,621],[171,623,622],[172,624,623],[173,625,627],[167,619,625],[175,627,626],[174,626,739],[135,587,628],[184,636,624],[176,628,630],[177,629,632],[178,630,629],[180,632,631],[181,633,640],[182,634,633],[179,631,634],[183,635,638],[187,639,635],[185,637,636],[186,638,637],[188,640,639],[42,189,45],[42,641,189],[45,189,497],[190,191,211],[191,192,193],[191,193,197],[190,194,191],[193,195,197],[196,198,197],[191,197,200],[197,198,200],[198,199,200],[200,201,202],[200,202,204],[202,203,204],[200,204,218],[204,205,206],[204,206,218],[207,211,209],[207,209,208],[190,211,210],[191,209,211],[207,212,211],[191,200,209],[209,214,213],[209,216,214],[214,216,215],[209,232,216],[200,240,209],[200,226,240],[206,217,218],[200,218,226],[218,219,220],[218,220,222],[220,221,222],[218,222,226],[222,223,224],[222,224,226],[224,225,226],[226,227,228],[226,228,258],[216,230,229],[216,232,230],[230,232,231],[209,240,232],[232,234,233],[232,236,234],[234,236,235],[232,240,236],[236,238,237],[236,240,238],[238,240,239],[226,252,240],[240,242,241],[240,244,242],[242,244,243],[240,248,244],[240,252,248],[244,246,245],[244,248,246],[246,248,247],[248,250,249],[248,255,250],[251,255,252],[251,252,253],[250,255,254],[248,252,255],[251,256,255],[228,257,258],[226,258,263],[258,259,260],[258,260,263],[226,263,252],[260,261,263],[262,264,263],[263,264,265],[252,263,265],[265,266,268],[264,267,265],[252,265,268],[252,268,269],[190,646,194],[191,644,192],[192,645,193],[191,194,643],[193,647,195],[195,649,197],[196,197,648],[196,650,198],[198,651,199],[199,652,200],[200,653,201],[201,654,202],[202,655,203],[203,656,204],[204,657,205],[205,658,206],[207,664,212],[207,208,659],[208,209,660],[210,211,662],[190,210,642],[211,212,663],[213,214,665],[209,213,661],[214,215,666],[215,216,667],[216,229,668],[206,669,217],[217,670,218],[218,671,219],[219,672,220],[220,673,221],[221,674,222],[222,675,223],[223,676,224],[224,677,225],[225,678,226],[226,679,227],[227,680,228],[228,709,257],[229,230,681],[230,231,682],[231,232,683],[232,233,684],[233,234,685],[234,235,686],[235,236,687],[236,237,688],[237,238,689],[238,239,690],[239,240,691],[240,241,692],[241,242,693],[242,243,694],[243,244,695],[244,245,696],[245,246,697],[246,247,698],[247,248,699],[248,249,700],[249,250,701],[251,253,703],[252,705,253],[252,269,704],[250,254,702],[254,255,706],[255,256,707],[251,708,256],[257,710,258],[258,711,259],[259,712,260],[260,713,261],[261,715,263],[262,263,714],[262,716,264],[265,267,717],[266,720,268],[265,718,266],[264,719,267],[268,721,269],[42,494,641],[189,641,497],[190,642,646],[191,643,644],[192,644,645],[194,646,643],[195,647,649],[196,648,650],[197,649,648],[198,650,651],[199,651,652],[193,645,647],[200,652,653],[201,653,654],[202,654,655],[203,655,656],[204,656,657],[205,657,658],[206,658,669],[207,659,664],[208,660,659],[209,661,660],[211,663,662],[210,662,642],[212,664,663],[213,665,661],[214,666,665],[215,667,666],[216,668,667],[229,681,668],[217,669,670],[218,670,671],[219,671,672],[220,672,673],[221,673,674],[222,674,675],[223,675,676],[224,676,677],[225,677,678],[226,678,679],[227,679,680],[228,680,709],[230,682,681],[231,683,682],[232,684,683],[233,685,684],[234,686,685],[235,687,686],[236,688,687],[237,689,688],[238,690,689],[239,691,690],[240,692,691],[241,693,692],[242,694,693],[243,695,694],[244,696,695],[245,697,696],[246,698,697],[247,699,698],[248,700,699],[249,701,700],[250,702,701],[253,705,703],[252,704,705],[254,706,702],[255,707,706],[256,708,707],[251,703,708],[257,709,710],[258,710,711],[259,711,712],[260,712,713],[261,713,715],[263,715,714],[262,714,716],[264,716,719],[267,719,717],[265,717,718],[266,718,720],[268,720,721],[269,721,704],[149,282,270],[149,284,282],[270,272,271],[270,274,272],[272,274,273],[270,278,274],[274,276,275],[274,278,276],[270,282,278],[276,278,277],[278,280,279],[278,282,280],[280,282,281],[174,287,284],[283,286,294],[284,294,286],[284,290,294],[284,286,285],[287,289,288],[287,288,290],[284,287,290],[288,291,290],[290,292,294],[290,293,292],[292,295,294],[297,299,300],[296,299,298],[296,300,299],[296,304,300],[300,304,307],[296,303,302],[296,302,304],[302,305,304],[306,308,307],[300,308,301],[300,307,308],[304,335,307],[304,369,335],[304,309,320],[309,310,312],[311,313,312],[309,312,313],[313,315,314],[313,314,318],[309,313,320],[314,316,318],[313,318,320],[317,319,318],[318,319,320],[319,321,320],[304,320,369],[320,361,369],[322,324,323],[322,323,325],[323,326,325],[322,329,328],[322,330,329],[322,325,330],[327,329,330],[325,334,330],[330,332,331],[330,334,332],[332,334,333],[325,342,359],[335,337,336],[335,339,337],[337,339,338],[335,348,339],[339,341,340],[339,348,341],[335,356,348],[335,369,356],[342,343,345],[344,346,345],[342,345,346],[341,348,347],[346,350,349],[346,349,352],[342,346,359],[349,351,352],[346,352,359],[348,354,353],[348,356,354],[354,356,355],[352,358,357],[352,357,359],[357,360,359],[325,374,334],[325,359,388],[325,388,374],[359,391,388],[361,363,362],[361,362,364],[361,364,369],[362,365,364],[364,366,372],[364,367,366],[368,371,372],[369,372,371],[364,372,369],[369,371,370],[366,373,372],[270,271,722],[271,272,723],[272,273,724],[273,274,725],[274,275,726],[275,276,727],[276,277,728],[277,278,729],[278,279,730],[279,280,731],[280,281,732],[281,282,733],[282,284,734],[174,739,287],[283,738,286],[283,294,735],[284,285,736],[285,286,737],[288,289,740],[287,741,289],[290,291,742],[288,743,291],[292,293,744],[290,745,293],[294,295,746],[292,747,295],[296,298,748],[297,751,299],[298,299,750],[297,300,749],[300,301,752],[302,757,305],[302,303,754],[296,755,303],[304,305,756],[306,307,758],[301,308,753],[306,760,308],[307,335,759],[304,761,309],[309,762,310],[310,764,312],[311,765,313],[311,312,763],[314,315,766],[313,767,315],[314,768,316],[317,318,769],[316,770,318],[319,773,321],[317,771,319],[320,321,772],[320,813,361],[322,328,774],[323,324,775],[322,776,324],[325,326,777],[323,778,326],[327,781,329],[328,329,780],[327,330,779],[330,331,782],[331,332,783],[332,333,784],[333,334,785],[325,794,342],[335,336,787],[336,337,788],[337,338,789],[338,339,790],[339,340,791],[340,341,792],[342,795,343],[344,798,346],[344,345,796],[343,797,345],[341,347,793],[347,348,799],[348,353,800],[349,350,801],[346,802,350],[349,803,351],[352,810,358],[351,804,352],[353,354,805],[354,355,806],[355,356,807],[357,812,360],[357,358,809],[359,360,811],[356,369,808],[334,374,786],[359,862,391],[362,363,814],[361,815,363],[364,365,816],[362,817,365],[366,367,818],[364,819,367],[368,823,371],[368,372,820],[369,370,821],[370,371,822],[372,373,824],[366,825,373],[374,376,375],[374,378,376],[376,378,377],[374,382,378],[378,380,379],[378,382,380],[374,386,382],[380,382,381],[382,384,383],[382,386,384],[384,386,385],[374,388,386],[387,390,398],[388,398,390],[388,394,398],[388,390,389],[391,393,392],[391,392,394],[388,391,394],[392,395,394],[394,396,398],[394,397,396],[396,399,398],[400,402,401],[400,404,402],[400,407,404],[402,404,403],[404,407,410],[400,406,405],[400,405,407],[405,408,407],[409,412,410],[404,412,411],[404,410,412],[407,413,410],[407,447,413],[413,415,414],[413,417,415],[415,417,416],[413,421,417],[417,419,418],[417,421,419],[413,425,421],[419,421,420],[421,423,422],[421,425,423],[423,425,424],[413,447,425],[407,426,437],[426,427,429],[428,430,429],[426,429,430],[430,432,431],[430,431,433],[426,430,437],[431,434,433],[430,433,437],[433,436,435],[433,435,437],[435,438,437],[407,437,447],[437,439,447],[439,441,440],[439,440,442],[439,442,447],[440,443,442],[442,444,450],[442,445,444],[446,449,450],[442,450,447],[447,449,448],[447,450,449],[444,451,450],[374,375,845],[375,376,846],[376,377,847],[377,378,848],[378,379,849],[379,380,850],[380,381,851],[381,382,852],[382,383,853],[383,384,854],[384,385,855],[385,386,856],[386,388,857],[387,398,858],[388,389,859],[389,390,860],[387,861,390],[392,393,863],[391,864,393],[394,395,865],[392,866,395],[396,397,867],[394,868,397],[398,399,869],[396,870,399],[400,401,871],[402,403,873],[401,402,872],[403,404,874],[404,411,875],[405,879,408],[405,406,876],[400,877,406],[407,408,878],[409,410,880],[411,412,882],[409,883,412],[410,413,881],[413,414,884],[414,415,885],[415,416,886],[416,417,887],[417,418,888],[418,419,889],[419,420,890],[420,421,891],[421,422,892],[422,423,893],[423,424,894],[424,425,895],[425,447,896],[407,897,426],[426,898,427],[427,900,429],[428,901,430],[428,429,899],[431,432,902],[430,903,432],[431,905,434],[433,907,436],[433,434,904],[435,436,906],[437,438,908],[435,909,438],[437,910,439],[440,441,911],[439,912,441],[442,443,913],[440,914,443],[444,445,915],[442,916,445],[446,450,917],[447,448,918],[448,449,919],[446,920,449],[450,451,921],[444,922,451],[270,722,601],[271,723,722],[272,724,723],[273,725,724],[274,726,725],[275,727,726],[276,728,727],[277,729,728],[278,730,729],[279,731,730],[280,732,731],[281,733,732],[282,734,733],[284,736,734],[283,735,738],[294,746,735],[285,737,736],[286,738,737],[287,739,741],[288,740,743],[289,741,740],[291,743,742],[292,744,747],[293,745,744],[290,742,745],[295,747,746],[296,748,755],[297,749,751],[298,750,748],[299,751,750],[300,752,749],[301,753,752],[302,754,757],[303,755,754],[305,757,756],[304,756,761],[306,758,760],[307,759,758],[308,760,753],[335,787,759],[309,761,762],[310,762,764],[311,763,765],[312,764,763],[313,765,767],[314,766,768],[315,767,766],[318,770,769],[316,768,770],[319,771,773],[317,769,771],[321,773,772],[320,772,813],[322,774,776],[323,775,778],[324,776,775],[326,778,777],[327,779,781],[328,780,774],[329,781,780],[330,782,779],[331,783,782],[332,784,783],[333,785,784],[334,786,785],[325,777,794],[336,788,787],[337,789,788],[338,790,789],[339,791,790],[340,792,791],[341,793,792],[342,794,795],[343,795,797],[344,796,798],[345,797,796],[346,798,802],[347,799,793],[348,800,799],[349,801,803],[350,802,801],[352,804,810],[351,803,804],[353,805,800],[354,806,805],[355,807,806],[356,808,807],[357,809,812],[358,810,809],[360,812,811],[374,845,786],[359,811,862],[361,813,815],[363,815,814],[365,817,816],[362,814,817],[367,819,818],[364,816,819],[369,821,808],[368,820,823],[372,824,820],[370,822,821],[371,823,822],[373,825,824],[366,818,825],[375,846,845],[376,847,846],[377,848,847],[378,849,848],[379,850,849],[380,851,850],[381,852,851],[382,853,852],[383,854,853],[384,855,854],[385,856,855],[386,857,856],[388,859,857],[387,858,861],[398,869,858],[389,860,859],[390,861,860],[391,862,864],[393,864,863],[395,866,865],[392,863,866],[397,868,867],[394,865,868],[399,870,869],[396,867,870],[400,871,877],[403,874,873],[401,872,871],[402,873,872],[404,875,874],[411,882,875],[405,876,879],[406,877,876],[408,879,878],[409,880,883],[410,881,880],[412,883,882],[407,878,897],[413,884,881],[414,885,884],[415,886,885],[416,887,886],[417,888,887],[418,889,888],[419,890,889],[420,891,890],[421,892,891],[422,893,892],[423,894,893],[424,895,894],[425,896,895],[426,897,898],[427,898,900],[428,899,901],[429,900,899],[430,901,903],[431,902,905],[432,903,902],[433,904,907],[434,905,904],[435,906,909],[436,907,906],[438,909,908],[437,908,910],[447,918,896],[439,910,912],[441,912,911],[443,914,913],[440,911,914],[445,916,915],[442,913,916],[446,917,920],[450,921,917],[448,919,918],[449,920,919],[451,922,921],[444,915,922],[453,456,455],[452,454,455],[452,455,456],[452,456,460],[456,457,464],[456,463,460],[452,458,459],[452,460,458],[458,460,461],[460,463,472],[462,463,464],[456,464,463],[463,527,472],[463,465,527],[465,466,467],[465,467,469],[467,468,469],[465,469,518],[469,470,471],[469,471,518],[465,518,527],[472,475,473],[474,475,476],[472,476,475],[476,477,478],[476,481,477],[472,483,476],[477,481,479],[480,481,482],[476,483,481],[481,483,482],[482,483,484],[472,485,483],[472,527,485],[485,527,572],[485,486,487],[485,488,486],[485,572,488],[486,488,489],[488,574,490],[488,490,491],[492,493,494],[493,495,496],[493,496,497],[493,497,494],[496,498,497],[499,500,501],[499,502,500],[500,502,503],[504,507,506],[499,505,506],[499,506,507],[499,507,502],[507,508,509],[502,507,511],[507,509,511],[509,510,511],[502,511,512],[511,543,512],[512,515,513],[514,515,516],[512,516,515],[471,517,518],[516,519,520],[516,523,519],[512,529,516],[519,523,521],[522,523,528],[516,529,523],[518,524,525],[518,525,527],[525,526,527],[523,529,528],[528,529,530],[512,548,529],[511,531,543],[512,543,548],[531,532,533],[531,533,535],[533,534,535],[531,535,539],[535,536,537],[535,537,539],[531,539,543],[537,538,539],[539,540,541],[539,541,543],[541,542,543],[543,546,548],[544,545,555],[544,555,546],[546,555,551],[544,546,547],[548,549,550],[548,551,549],[546,551,548],[549,551,552],[551,555,553],[551,553,554],[553,555,556],[558,561,560],[557,559,560],[557,560,561],[557,561,565],[561,562,569],[561,568,565],[557,563,564],[557,565,563],[563,565,566],[567,568,569],[561,569,568],[565,568,576],[570,571,574],[570,574,572],[488,572,574],[570,572,573],[490,574,575],[576,579,577],[578,579,580],[576,580,579],[580,581,582],[580,585,581],[576,587,580],[581,585,583],[584,585,586],[580,587,585],[585,587,586],[586,587,588],[568,624,576],[568,602,624],[589,590,591],[589,592,590],[590,592,593],[594,597,596],[589,595,596],[589,596,597],[589,597,592],[597,598,599],[592,597,601],[597,599,601],[599,600,601],[592,601,609],[601,736,609],[602,603,604],[602,604,606],[604,605,606],[602,606,615],[606,607,608],[606,608,615],[602,615,624],[609,612,610],[611,612,613],[609,613,612],[608,614,615],[613,616,617],[613,620,616],[609,626,613],[616,620,618],[619,620,625],[613,626,620],[615,621,622],[615,622,624],[622,623,624],[620,626,625],[625,626,627],[609,736,626],[576,628,587],[576,624,628],[624,636,628],[628,629,630],[628,631,629],[628,636,631],[629,631,632],[631,639,633],[631,633,634],[635,639,638],[636,638,639],[631,636,639],[636,637,638],[633,639,640],[494,497,641],[642,663,643],[643,645,644],[643,649,645],[642,643,646],[645,649,647],[648,649,650],[643,652,649],[649,652,650],[650,652,651],[652,654,653],[652,656,654],[654,656,655],[652,670,656],[656,658,657],[656,670,658],[659,661,663],[659,660,661],[642,662,663],[643,663,661],[659,663,664],[643,661,652],[661,665,666],[661,666,668],[666,667,668],[661,668,684],[652,661,692],[652,692,678],[658,670,669],[652,678,670],[670,672,671],[670,674,672],[672,674,673],[670,678,674],[674,676,675],[674,678,676],[676,678,677],[678,680,679],[678,710,680],[668,681,682],[668,682,684],[682,683,684],[661,684,692],[684,685,686],[684,686,688],[686,687,688],[684,688,692],[688,689,690],[688,690,692],[690,691,692],[678,692,704],[692,693,694],[692,694,696],[694,695,696],[692,696,700],[692,700,704],[696,697,698],[696,698,700],[698,699,700],[700,701,702],[700,702,707],[703,704,707],[703,705,704],[702,706,707],[700,707,704],[703,707,708],[680,710,709],[678,715,710],[710,712,711],[710,715,712],[678,704,715],[712,715,713],[714,715,716],[715,717,716],[704,717,715],[717,720,718],[716,717,719],[704,720,717],[704,721,720],[601,722,734],[601,734,736],[722,723,724],[722,724,726],[724,725,726],[722,726,730],[726,727,728],[726,728,730],[722,730,734],[728,729,730],[730,731,732],[730,732,734],[732,733,734],[626,736,739],[735,746,738],[736,738,746],[736,746,742],[736,737,738],[739,740,741],[739,742,740],[736,742,739],[740,742,743],[742,746,744],[742,744,745],[744,746,747],[749,752,751],[748,750,751],[748,751,752],[748,752,756],[752,759,756],[748,754,755],[748,756,754],[754,756,757],[758,759,760],[752,753,760],[752,760,759],[756,759,787],[756,787,821],[756,772,761],[761,764,762],[763,764,765],[761,765,764],[765,766,767],[765,770,766],[761,772,765],[766,770,768],[765,772,770],[769,770,771],[770,772,771],[771,772,773],[756,821,772],[772,821,813],[774,775,776],[774,777,775],[775,777,778],[774,780,781],[774,781,782],[774,782,777],[779,782,781],[777,782,786],[782,783,784],[782,784,786],[784,785,786],[777,811,794],[787,788,789],[787,789,791],[789,790,791],[787,791,800],[791,792,793],[791,793,800],[787,800,808],[787,808,821],[794,797,795],[796,797,798],[794,798,797],[793,799,800],[798,801,802],[798,804,801],[794,811,798],[801,804,803],[798,811,804],[800,805,806],[800,806,808],[806,807,808],[804,809,810],[804,811,809],[809,811,812],[777,786,845],[777,859,811],[777,845,859],[811,859,862],[813,814,815],[813,816,814],[813,821,816],[814,816,817],[816,824,818],[816,818,819],[820,824,823],[821,823,824],[816,821,824],[821,822,823],[818,824,825],[827,829,925],[828,830,829],[832,829,830],[832,830,826],[827,831,829],[829,836,924],[832,833,834],[832,834,836],[834,835,836],[836,837,838],[836,838,840],[832,836,829],[836,844,924],[838,839,840],[836,840,844],[840,841,842],[840,842,844],[842,843,844],[827,991,831],[827,927,987],[831,989,829],[828,829,988],[828,990,830],[826,830,986],[832,826,992],[832,993,833],[833,994,834],[834,995,835],[835,996,836],[836,997,837],[837,998,838],[838,999,839],[839,1000,840],[840,1001,841],[841,1002,842],[842,1003,843],[843,1004,844],[844,1011,929],[845,846,847],[845,847,849],[847,848,849],[845,849,853],[849,850,851],[849,851,853],[845,853,857],[851,852,853],[853,854,855],[853,855,857],[855,856,857],[845,857,859],[858,869,861],[859,861,869],[859,869,865],[859,860,861],[862,863,864],[862,865,863],[859,865,862],[863,865,866],[865,869,867],[865,867,868],[867,869,870],[871,872,873],[871,873,875],[871,875,878],[873,874,875],[875,881,878],[871,876,877],[871,878,876],[876,878,879],[880,881,883],[875,882,883],[875,883,881],[878,881,884],[878,884,918],[884,885,886],[884,886,888],[886,887,888],[884,888,892],[888,889,890],[888,890,892],[884,892,896],[890,891,892],[892,893,894],[892,894,896],[894,895,896],[884,896,918],[878,908,897],[897,900,898],[899,900,901],[897,901,900],[901,902,903],[901,904,902],[897,908,901],[902,904,905],[901,908,904],[904,906,907],[904,908,906],[906,908,909],[878,918,908],[908,918,910],[910,911,912],[910,913,911],[910,918,913],[911,913,914],[913,921,915],[913,915,916],[917,921,920],[913,918,921],[918,919,920],[918,920,921],[915,921,922],[928,924,923],[827,925,927],[925,829,924],[925,928,926],[925,924,928],[924,844,944],[844,929,930],[844,930,932],[930,931,932],[844,932,936],[932,933,934],[932,934,936],[934,935,936],[844,936,944],[936,937,938],[936,938,940],[938,939,940],[936,940,944],[940,941,942],[940,942,944],[944,942,943],[924,944,945],[944,967,945],[945,947,946],[945,949,947],[947,949,948],[945,953,949],[949,951,950],[949,953,951],[951,953,952],[945,961,953],[953,955,954],[953,957,955],[955,957,956],[945,967,961],[953,961,957],[957,959,958],[957,961,959],[959,961,960],[961,963,962],[961,965,963],[963,965,964],[961,980,965],[967,966,971],[967,976,961],[961,976,980],[980,976,984],[976,968,984],[976,969,968],[967,970,976],[975,974,970],[967,971,970],[971,972,970],[976,974,973],[976,970,974],[965,978,977],[965,980,978],[978,980,979],[980,982,981],[980,984,982],[982,984,983],[984,968,985],[923,924,1005],[925,926,1007],[927,925,1009],[928,1008,926],[928,923,1010],[929,1012,930],[930,1013,931],[931,1014,932],[932,1015,933],[933,1016,934],[934,1017,935],[935,1018,936],[936,1019,937],[937,1020,938],[938,1021,939],[939,1022,940],[940,1023,941],[941,1024,942],[942,1025,943],[944,943,1026],[924,945,1006],[945,946,1027],[946,947,1028],[947,948,1029],[948,949,1030],[949,950,1031],[944,1049,967],[950,951,1032],[951,952,1033],[952,953,1034],[953,954,1035],[954,955,1036],[955,956,1037],[956,957,1038],[957,958,1039],[958,959,1040],[959,960,1041],[960,961,1042],[961,962,1043],[962,963,1044],[963,964,1045],[964,965,1046],[965,977,1047],[967,1048,966],[985,968,1067],[969,1050,968],[975,970,1057],[966,1053,971],[971,1054,972],[972,1052,970],[974,1055,973],[975,1056,974],[976,973,1058],[976,1051,969],[977,978,1059],[978,979,1060],[979,980,1061],[980,981,1062],[981,982,1063],[982,983,1064],[983,984,1065],[984,985,1066],[827,987,991],[927,1009,987],[829,989,988],[828,988,990],[830,990,986],[831,991,989],[826,986,992],[832,992,993],[833,993,994],[834,994,995],[835,995,996],[836,996,997],[837,997,998],[838,998,999],[839,999,1000],[840,1000,1001],[841,1001,1002],[842,1002,1003],[843,1003,1004],[844,1004,1011],[987,1007,989],[988,989,990],[992,990,989],[992,986,990],[987,989,991],[989,1006,996],[992,994,993],[992,996,994],[994,996,995],[996,998,997],[996,1000,998],[992,989,996],[996,1006,1004],[998,1000,999],[996,1004,1000],[1000,1002,1001],[1000,1004,1002],[1002,1004,1003],[924,1006,1005],[925,1007,1009],[926,1008,1007],[928,1010,1008],[923,1005,1010],[929,1011,1012],[930,1012,1013],[931,1013,1014],[932,1014,1015],[933,1015,1016],[934,1016,1017],[935,1017,1018],[936,1018,1019],[937,1019,1020],[938,1020,1021],[939,1021,1022],[940,1022,1023],[941,1023,1024],[942,1024,1025],[943,1025,1026],[945,1027,1006],[944,1026,1049],[946,1028,1027],[947,1029,1028],[948,1030,1029],[949,1031,1030],[950,1032,1031],[951,1033,1032],[952,1034,1033],[953,1035,1034],[954,1036,1035],[955,1037,1036],[956,1038,1037],[957,1039,1038],[958,1040,1039],[959,1041,1040],[960,1042,1041],[961,1043,1042],[962,1044,1043],[963,1045,1044],[964,1046,1045],[965,1047,1046],[977,1059,1047],[967,1049,1048],[968,1050,1067],[969,1051,1050],[970,1052,1057],[966,1048,1053],[971,1053,1054],[972,1054,1052],[973,1055,1058],[975,1057,1056],[974,1056,1055],[976,1058,1051],[978,1060,1059],[979,1061,1060],[980,1062,1061],[981,1063,1062],[982,1064,1063],[983,1065,1064],[984,1066,1065],[985,1067,1066],[1010,1005,1006],[987,1009,1007],[1007,1006,989],[1007,1008,1010],[1007,1010,1006],[1006,1026,1004],[1004,1012,1011],[1004,1014,1012],[1012,1014,1013],[1004,1018,1014],[1014,1016,1015],[1014,1018,1016],[1016,1018,1017],[1004,1026,1018],[1018,1020,1019],[1018,1022,1020],[1020,1022,1021],[1018,1026,1022],[1022,1024,1023],[1022,1026,1024],[1026,1025,1024],[1006,1027,1026],[1026,1027,1049],[1027,1028,1029],[1027,1029,1031],[1029,1030,1031],[1027,1031,1035],[1031,1032,1033],[1031,1033,1035],[1033,1034,1035],[1027,1035,1043],[1035,1036,1037],[1035,1037,1039],[1037,1038,1039],[1027,1043,1049],[1035,1039,1043],[1039,1040,1041],[1039,1041,1043],[1041,1042,1043],[1043,1044,1045],[1043,1045,1047],[1045,1046,1047],[1043,1047,1062],[1049,1053,1048],[1049,1043,1058],[1043,1062,1058],[1062,1066,1058],[1058,1066,1050],[1058,1050,1051],[1049,1058,1052],[1057,1052,1056],[1049,1052,1053],[1053,1052,1054],[1058,1055,1056],[1058,1056,1052],[1047,1059,1060],[1047,1060,1062],[1060,1061,1062],[1062,1063,1064],[1062,1064,1066],[1064,1065,1066],[1066,1067,1050],[1068,1113,1069],[1069,1122,1078],[1071,1072,1073],[1070,1072,1071],[1071,1073,1075],[1074,1075,1073],[1071,1075,1076],[1075,1077,1076],[1075,1068,1069],[1075,1069,1079],[1069,1078,1079],[1079,1080,1081],[1075,1079,1077],[1079,1081,1083],[1081,1082,1083],[1079,1083,1101],[1083,1084,1085],[1083,1085,1101],[1085,1100,1101],[1079,1101,1104],[1079,1097,1077],[1079,1104,1097],[1077,1090,1086],[1077,1091,1090],[1086,1088,1087],[1086,1089,1088],[1086,1090,1089],[1077,1092,1091],[1077,1093,1092],[1077,1094,1093],[1077,1095,1094],[1077,1096,1095],[1077,1097,1096],[1097,1099,1098],[1097,3192,1099],[1070,1116,1072],[1070,1071,1114],[1072,1117,1073],[1074,1073,1118],[1074,1119,1075],[1071,1076,1115],[1076,1077,1120],[1075,1112,1068],[1078,1123,1079],[1079,1124,1080],[1080,1125,1081],[1081,1126,1082],[1082,1127,1083],[1083,1128,1084],[1084,1129,1085],[1085,1144,1100],[1077,1086,1121],[1086,1087,1130],[1087,1088,1131],[1088,1089,1132],[1089,1090,1133],[1090,1091,1134],[1091,1092,1135],[1092,1093,1136],[1093,1094,1137],[1094,1095,1138],[1095,1096,1139],[1096,1097,1140],[1097,1098,1141],[1098,1099,1142],[1099,3188,1143],[1101,1102,1103],[1101,1103,1104],[1104,1105,3217],[1105,1106,3217],[1097,1104,3217],[1106,1107,3224],[1107,1108,3224],[1108,1109,3224],[1109,1110,2153],[1110,1111,2153],[1109,2153,3224],[1100,1145,1101],[1101,1146,1102],[1102,1147,1103],[1103,1148,1104],[1104,1149,1105],[1105,1150,1106],[1106,1151,1107],[1107,1152,1108],[1108,1153,1109],[1109,1154,1110],[1110,1155,1111],[1068,1112,1113],[1069,1113,1122],[1071,1115,1114],[1070,1114,1116],[1072,1116,1117],[1073,1117,1118],[1074,1118,1119],[1076,1120,1115],[1077,1121,1120],[1075,1119,1112],[1078,1122,1123],[1079,1123,1124],[1080,1124,1125],[1081,1125,1126],[1082,1126,1127],[1083,1127,1128],[1084,1128,1129],[1085,1129,1144],[1086,1130,1121],[1087,1131,1130],[1088,1132,1131],[1089,1133,1132],[1090,1134,1133],[1091,1135,1134],[1092,1136,1135],[1093,1137,1136],[1094,1138,1137],[1095,1139,1138],[1096,1140,1139],[1097,1141,1140],[1098,1142,1141],[1099,1143,1142],[3188,3276,1143],[1115,1117,1116],[1114,1115,1116],[1115,1119,1117],[1118,1117,1119],[1115,1120,1119],[1119,1120,1121],[1119,1113,1112],[1119,1123,1113],[1113,1123,1122],[1123,1125,1124],[1119,1121,1123],[1123,1127,1125],[1125,1127,1126],[1123,1145,1127],[1127,1129,1128],[1127,1145,1129],[1129,1145,1144],[1123,1148,1145],[1123,1121,1141],[1123,1141,1148],[1121,1130,1134],[1121,1134,1135],[1130,1131,1132],[1130,1132,1133],[1130,1133,1134],[1121,1135,1136],[1121,1136,1137],[1121,1137,1138],[1121,1138,1139],[1121,1139,1140],[1121,1140,1141],[1141,1142,1143],[1141,1143,3280],[1100,1144,1145],[1101,1145,1146],[1102,1146,1147],[1103,1147,1148],[1104,1148,1149],[1105,1149,1150],[1106,1150,1151],[1107,1151,1152],[1108,1152,1153],[1109,1153,1154],[1110,1154,1155],[1145,1147,1146],[1145,1148,1147],[1148,3305,1149],[1149,3305,1150],[1141,3305,1148],[1150,3312,1151],[1151,3312,1152],[1152,3312,1153],[1153,2208,1154],[1154,2208,1155],[1153,3312,2208],[1156,1157,1158],[1156,1158,1160],[1156,1160,1159],[1158,1162,1160],[1158,1161,1162],[1160,1162,1186],[1156,1767,1157],[1157,1768,1158],[1159,1160,1769],[1156,1159,1766],[1160,1186,1770],[1158,1771,1161],[1161,1772,1162],[1163,1166,1164],[1165,1172,1166],[1164,1166,1172],[1167,1170,1168],[1164,1170,1167],[1169,1170,1173],[1164,1167,1171],[1164,1172,1170],[1170,1172,1175],[1170,1175,1173],[1173,1175,1174],[1172,1176,1175],[1176,1178,1177],[1176,1177,1239],[1175,1176,1192],[1175,1192,1179],[1179,1181,1180],[1179,1183,1181],[1181,1183,1182],[1179,1188,1183],[1183,1185,1184],[1183,1188,1185],[1179,1192,1188],[1176,1249,1192],[1192,1249,1194],[1163,1164,1773],[1164,1171,1774],[1165,1166,1775],[1163,1776,1166],[1167,1781,1171],[1167,1168,1777],[1168,1170,1778],[1169,1780,1170],[1165,1782,1172],[1169,1173,1779],[1173,1174,1783],[1174,1175,1784],[1175,1179,1785],[1172,1786,1176],[1176,1788,1178],[1177,1178,1787],[1179,1180,1789],[1180,1181,1790],[1181,1182,1791],[1182,1183,1792],[1183,1184,1793],[1184,1185,1794],[1185,1187,1795],[1162,1796,1186],[1185,1188,1187],[1188,1190,1189],[1188,1192,1190],[1190,1192,1191],[1193,1194,1334],[1193,1195,1194],[1196,1199,1197],[1198,1205,1199],[1197,1199,1205],[1200,1203,1201],[1197,1203,1200],[1202,1203,1206],[1197,1200,1204],[1197,1205,1203],[1203,1205,1208],[1203,1208,1206],[1206,1208,1207],[1205,1209,1208],[1209,1211,1210],[1209,1210,1369],[1208,1224,1212],[1208,1209,1224],[1209,1415,1224],[1212,1214,1213],[1212,1216,1214],[1214,1216,1215],[1212,1220,1216],[1216,1218,1217],[1216,1220,1218],[1212,1224,1220],[1218,1220,1219],[1220,1222,1221],[1220,1224,1222],[1222,1224,1223],[1224,1415,1225],[1225,1423,1227],[1225,1227,1226],[1187,1188,1797],[1188,1189,1798],[1189,1190,1799],[1190,1191,1800],[1191,1192,1801],[1192,1194,1802],[1193,1333,1803],[1194,1195,1804],[1193,1805,1195],[1196,1197,1806],[1197,1204,1807],[1198,1199,1808],[1196,1809,1199],[1200,1814,1204],[1200,1201,1810],[1201,1203,1811],[1202,1813,1203],[1198,1815,1205],[1202,1206,1812],[1206,1207,1816],[1207,1208,1817],[1205,1819,1209],[1209,1821,1211],[1210,1211,1820],[1208,1212,1818],[1212,1213,1822],[1213,1214,1823],[1214,1215,1824],[1215,1216,1825],[1216,1217,1826],[1217,1218,1827],[1218,1219,1828],[1219,1220,1829],[1220,1221,1830],[1221,1222,1831],[1222,1223,1832],[1223,1224,1833],[1224,1225,1834],[1227,1422,1837],[1225,1226,1835],[1226,1227,1836],[1156,1766,1767],[1157,1767,1768],[1159,1769,1766],[1160,1770,1769],[1158,1768,1771],[1161,1771,1772],[1162,1772,1796],[1164,1774,1773],[1171,1781,1774],[1165,1775,1782],[1166,1776,1775],[1163,1773,1776],[1167,1777,1781],[1168,1778,1777],[1169,1779,1780],[1170,1780,1778],[1173,1783,1779],[1174,1784,1783],[1175,1785,1784],[1172,1782,1786],[1176,1786,1788],[1177,1787,1850],[1178,1788,1787],[1179,1789,1785],[1180,1790,1789],[1181,1791,1790],[1182,1792,1791],[1183,1793,1792],[1184,1794,1793],[1185,1795,1794],[1186,1796,1770],[1187,1797,1795],[1188,1798,1797],[1189,1799,1798],[1190,1800,1799],[1191,1801,1800],[1192,1802,1801],[1194,1804,1802],[1193,1803,1805],[1195,1805,1804],[1197,1807,1806],[1204,1814,1807],[1198,1808,1815],[1199,1809,1808],[1196,1806,1809],[1200,1810,1814],[1201,1811,1810],[1202,1812,1813],[1203,1813,1811],[1206,1816,1812],[1207,1817,1816],[1208,1818,1817],[1205,1815,1819],[1209,1819,1821],[1210,1820,1980],[1211,1821,1820],[1212,1822,1818],[1213,1823,1822],[1214,1824,1823],[1215,1825,1824],[1216,1826,1825],[1217,1827,1826],[1218,1828,1827],[1219,1829,1828],[1220,1830,1829],[1221,1831,1830],[1222,1832,1831],[1223,1833,1832],[1224,1834,1833],[1225,1835,1834],[1226,1836,1835],[1227,1837,1836],[1228,1277,1231],[1229,1231,1230],[1230,1231,1277],[1230,1277,1288],[1232,1234,1233],[1234,1257,1235],[1230,1232,1236],[1230,1234,1232],[1230,1289,1237],[1230,1288,1289],[1230,1261,1234],[1234,1261,1260],[1230,1237,1238],[1230,1238,1261],[1177,1240,1239],[1176,1239,1247],[1241,1245,1242],[1239,1243,1242],[1239,1242,1245],[1239,1245,1247],[1244,1246,1245],[1245,1246,1247],[1246,1248,1247],[1176,1247,1249],[1249,1251,1250],[1249,1250,1254],[1194,1249,1254],[1252,1254,1253],[1252,1334,1254],[1250,1255,1254],[1256,1257,1258],[1234,1258,1257],[1234,1263,1258],[1258,1266,1259],[1234,1260,1262],[1234,1262,1265],[1234,1265,1263],[1258,1263,1264],[1258,1264,1269],[1258,1269,1270],[1258,1268,1266],[1258,1271,1268],[1266,1268,1267],[1258,1270,1271],[1268,1271,1272],[1268,1272,1273],[1268,1273,1274],[1268,1274,1402],[1228,1231,1838],[1229,1230,1839],[1230,1236,1840],[1229,1841,1231],[1232,1233,1842],[1233,1234,1843],[1234,1235,1844],[1232,1846,1236],[1237,1848,1238],[1239,1853,1243],[1239,1240,1849],[1177,1850,1240],[1241,1242,1851],[1242,1243,1852],[1241,1855,1245],[1244,1245,1854],[1246,1858,1248],[1244,1856,1246],[1247,1248,1857],[1247,1859,1249],[1249,1861,1251],[1250,1251,1860],[1252,1253,1862],[1253,1254,1863],[1254,1255,1864],[1250,1865,1255],[1235,1257,1845],[1256,1867,1257],[1256,1258,1866],[1258,1259,1868],[1260,1261,1870],[1238,1871,1261],[1260,1872,1262],[1262,1875,1265],[1263,1874,1264],[1264,1879,1269],[1263,1265,1873],[1259,1266,1869],[1266,1267,1876],[1267,1268,1877],[1268,1398,1878],[1269,1880,1270],[1270,1881,1271],[1271,1882,1272],[1272,1883,1273],[1273,1884,1274],[1274,2012,1402],[1275,1277,1276],[1275,1279,1277],[1275,1278,1279],[1277,1279,1285],[1279,1287,1285],[1279,1291,1287],[1279,1280,1281],[1279,1281,1282],[1279,1282,1292],[1282,1283,1299],[1279,1292,1291],[1282,1293,1292],[1282,1294,1293],[1282,1299,1295],[1282,1295,1294],[1295,1299,1296],[1277,1290,1288],[1277,1284,1290],[1277,1286,1284],[1277,1285,1286],[1296,1299,1297],[1297,1299,1298],[1299,1300,1301],[1299,1301,1303],[1298,1299,1303],[1301,1302,1303],[1303,1304,1309],[1298,1303,1305],[1303,1306,1305],[1303,1307,1306],[1303,1308,1307],[1303,1311,1308],[1308,1311,1314],[1311,1315,1314],[1303,1309,1311],[1309,1310,1311],[1311,1312,1313],[1311,1313,1321],[1311,1316,1315],[1311,1317,1316],[1311,1321,1317],[1313,1320,1321],[1317,1321,1318],[1318,1321,1319],[1319,1321,1324],[1321,1325,1324],[1321,1322,1323],[1321,1323,1331],[1325,1331,1326],[1326,1331,1327],[1321,1331,1325],[1323,1330,1331],[1327,1331,1328],[1328,1331,1329],[1331,1332,1478],[1276,1277,1886],[1275,1276,1885],[1228,1887,1277],[1275,1888,1278],[1278,1889,1279],[1279,1890,1280],[1280,1891,1281],[1281,1892,1282],[1282,1893,1283],[1283,1909,1299],[1284,1286,1894],[1285,1896,1286],[1285,1287,1895],[1287,1291,1897],[1288,1899,1289],[1288,1290,1898],[1284,1900,1290],[1237,1289,1847],[1291,1292,1901],[1292,1293,1902],[1293,1294,1903],[1294,1295,1904],[1295,1296,1905],[1296,1297,1906],[1297,1298,1907],[1299,1910,1300],[1300,1911,1301],[1301,1912,1302],[1302,1913,1303],[1303,1914,1304],[1304,1919,1309],[1298,1305,1908],[1305,1306,1915],[1306,1307,1916],[1307,1308,1917],[1308,1314,1918],[1309,1920,1310],[1310,1921,1311],[1311,1922,1312],[1312,1923,1313],[1314,1315,1924],[1315,1316,1925],[1316,1317,1926],[1317,1318,1927],[1318,1319,1928],[1319,1324,1929],[1313,1930,1320],[1320,1931,1321],[1321,1932,1322],[1322,1933,1323],[1324,1325,1934],[1325,1326,1935],[1326,1327,1936],[1327,1328,1937],[1328,1329,1938],[1329,1471,1939],[1323,1940,1330],[1330,1941,1331],[1331,1942,1332],[1332,2088,1478],[1193,1334,1333],[1194,1254,1334],[1252,1335,1334],[1337,1340,1338],[1337,1342,1340],[1339,1340,1346],[1340,1345,1348],[1341,1344,1342],[1343,1345,1344],[1342,1344,1345],[1336,1342,1337],[1340,1342,1345],[1340,1348,1346],[1346,1348,1347],[1345,1349,1348],[1348,1349,1381],[1349,1351,1350],[1349,1350,1352],[1350,1353,1352],[1349,1352,1360],[1354,1357,1355],[1352,1356,1355],[1352,1355,1357],[1352,1357,1360],[1357,1358,1359],[1357,1359,1360],[1359,1361,1360],[1349,1360,1388],[1348,1381,1362],[1349,1388,1381],[1362,1364,1363],[1362,1366,1364],[1364,1366,1365],[1362,1377,1366],[1366,1368,1367],[1366,1377,1368],[1362,1381,1377],[1210,1370,1369],[1209,1369,1383],[1372,1376,1373],[1369,1374,1373],[1369,1373,1376],[1369,1376,1383],[1375,1382,1376],[1368,1377,1371],[1377,1379,1378],[1377,1381,1379],[1379,1381,1380],[1376,1382,1383],[1382,1384,1383],[1381,1388,1393],[1385,1393,1388],[1385,1387,1386],[1385,1386,1396],[1388,1390,1389],[1385,1388,1389],[1385,1389,1391],[1392,1393,1396],[1392,1394,1393],[1392,1396,1395],[1385,1396,1393],[1386,1397,1396],[1268,1399,1398],[1268,1401,1399],[1268,1402,1401],[1399,1401,1400],[1401,1402,1403],[1401,1403,1404],[1401,1404,1405],[1401,1405,1406],[1401,1410,1409],[1401,1412,1410],[1410,1412,1411],[1401,1406,1412],[1406,1407,1412],[1407,1408,1412],[1408,1413,1412],[1412,1413,1414],[1414,1456,1454],[1412,1414,1454],[1454,1456,1457],[1209,1383,1415],[1415,1417,1416],[1415,1416,1420],[1225,1415,1420],[1418,1420,1419],[1418,1423,1420],[1416,1421,1420],[1227,1423,1422],[1225,1420,1423],[1418,1424,1423],[1426,1429,1427],[1426,1431,1429],[1428,1429,1435],[1429,1434,1437],[1430,1433,1431],[1432,1434,1433],[1431,1433,1434],[1425,1431,1426],[1429,1431,1434],[1429,1437,1435],[1435,1437,1436],[1434,1438,1437],[1437,1438,1613],[1438,1440,1439],[1438,1439,1441],[1439,1442,1441],[1438,1441,1449],[1443,1446,1444],[1441,1445,1444],[1441,1444,1446],[1441,1446,1449],[1446,1447,1448],[1446,1448,1449],[1448,1450,1449],[1438,1449,1613],[1412,1452,1451],[1412,1454,1452],[1452,1454,1453],[1454,1490,1455],[1333,1334,1943],[1334,1335,1944],[1252,1945,1335],[1336,1337,1946],[1337,1338,1947],[1339,1950,1340],[1338,1340,1948],[1341,1342,1951],[1336,1952,1342],[1343,1344,1953],[1341,1954,1344],[1343,1955,1345],[1339,1346,1949],[1346,1347,1956],[1347,1348,1957],[1345,1959,1349],[1348,1362,1958],[1349,1961,1351],[1350,1351,1960],[1352,1966,1356],[1352,1353,1962],[1350,1963,1353],[1354,1355,1964],[1355,1356,1965],[1354,1967,1357],[1357,1968,1358],[1359,1971,1361],[1358,1969,1359],[1360,1361,1970],[1362,1363,1972],[1363,1364,1973],[1364,1365,1974],[1365,1366,1975],[1366,1367,1976],[1367,1368,1977],[1368,1371,1978],[1369,1984,1374],[1369,1370,1979],[1210,1980,1370],[1372,1373,1982],[1373,1374,1983],[1372,1986,1376],[1375,1376,1985],[1371,1377,1981],[1377,1378,1987],[1378,1379,1988],[1379,1380,1989],[1380,1381,1990],[1382,1994,1384],[1375,1992,1382],[1383,1384,1993],[1381,1393,1991],[1360,1998,1388],[1386,1387,1996],[1385,1997,1387],[1388,2000,1390],[1389,1390,1999],[1385,1391,1995],[1389,2001,1391],[1392,1395,2002],[1393,1394,2003],[1392,2004,1394],[1395,1396,2005],[1396,1397,2006],[1386,2007,1397],[1398,1399,2008],[1399,1400,2009],[1400,1401,2010],[1401,1409,2011],[1402,2013,1403],[1403,2014,1404],[1404,2015,1405],[1405,2016,1406],[1406,2017,1407],[1407,2018,1408],[1409,1410,2019],[1410,1411,2020],[1411,1412,2021],[1408,2023,1413],[1413,2024,1414],[1412,1451,2022],[1383,2025,1415],[1415,2027,1417],[1416,1417,2026],[1418,1419,2028],[1419,1420,2029],[1420,1421,2030],[1416,2031,1421],[1422,1423,2032],[1423,1424,2033],[1418,2034,1424],[1425,1426,2035],[1426,1427,2036],[1428,2039,1429],[1427,1429,2037],[1430,1431,2040],[1425,2041,1431],[1432,1433,2042],[1430,2043,1433],[1432,2044,1434],[1428,1435,2038],[1435,1436,2045],[1436,1437,2046],[1434,2048,1438],[1437,1586,2047],[1438,2050,1440],[1439,1440,2049],[1441,2055,1445],[1441,1442,2051],[1439,2052,1442],[1443,1444,2053],[1444,1445,2054],[1443,2056,1446],[1446,2057,1447],[1448,2060,1450],[1447,2058,1448],[1449,1450,2059],[1451,1452,2061],[1452,1453,2062],[1453,1454,2063],[1454,1455,2064],[1455,1490,2065],[1454,1457,1458],[1454,1458,1459],[1469,1470,1502],[1474,1475,1488],[1329,1480,1471],[1471,1480,1472],[1472,1480,1473],[1329,1331,1480],[1331,1478,1480],[1478,1479,1480],[1473,1480,1475],[1475,1480,1488],[1480,1481,1486],[1474,1488,1476],[1476,1488,1477],[1477,1488,1482],[1483,1499,1484],[1484,1499,1485],[1470,1485,1499],[1482,1499,1483],[1482,1488,1499],[1480,1486,1488],[1486,1487,1488],[1488,1504,1499],[1488,1489,1504],[1454,1459,1492],[1459,1460,1492],[1460,1461,1492],[1461,1462,1492],[1462,1464,1492],[1454,1492,1490],[1490,1492,1491],[1464,1496,1492],[1464,1465,1496],[1465,1466,1496],[1463,1496,1466],[1463,1467,1502],[1468,1469,1502],[1467,1468,1502],[1463,1502,1496],[1496,1502,1498],[1493,1498,1502],[1492,1495,1494],[1492,1496,1495],[1496,1498,1497],[1470,1499,1502],[1499,1504,1505],[1499,1500,1502],[1500,1501,1502],[1499,1503,1500],[1414,2066,1456],[1456,2067,1457],[1457,2068,1458],[1458,2069,1459],[1459,2070,1460],[1460,2071,1461],[1461,2072,1462],[1462,2074,1464],[1463,1466,2073],[1464,2075,1465],[1465,2076,1466],[1463,2077,1467],[1467,2078,1468],[1468,2079,1469],[1469,2080,1470],[1471,1472,2081],[1472,1473,2082],[1473,1475,2083],[1474,2085,1475],[1474,1476,2084],[1476,1477,2086],[1478,2089,1479],[1479,2090,1480],[1480,2091,1481],[1477,1482,2087],[1482,1483,2092],[1484,1485,2094],[1470,2095,1485],[1483,1484,2093],[1481,2096,1486],[1486,2097,1487],[1487,2098,1488],[1488,2099,1489],[1489,2114,1504],[1490,1491,2100],[1491,1492,2101],[1492,1494,2102],[1493,2108,1498],[1493,1502,2103],[1494,1495,2104],[1495,1496,2105],[1496,1497,2106],[1497,1498,2107],[1499,2113,1503],[1499,1505,2109],[1500,2111,1501],[1501,2112,1502],[1500,1503,2110],[1504,2115,1505],[1231,1841,1838],[1228,1838,1887],[1236,1846,1840],[1230,1840,1839],[1229,1839,1841],[1233,1843,1842],[1234,1844,1843],[1235,1845,1844],[1232,1842,1846],[1237,1847,1848],[1238,1848,1871],[1239,1849,1853],[1240,1850,1849],[1242,1852,1851],[1243,1853,1852],[1241,1851,1855],[1245,1855,1854],[1246,1856,1858],[1244,1854,1856],[1248,1858,1857],[1247,1857,1859],[1249,1859,1861],[1250,1860,1865],[1251,1861,1860],[1254,1864,1863],[1252,1862,1945],[1253,1863,1862],[1255,1865,1864],[1256,1866,1867],[1257,1867,1845],[1258,1868,1866],[1259,1869,1868],[1261,1871,1870],[1260,1870,1872],[1262,1872,1875],[1263,1873,1874],[1264,1874,1879],[1265,1875,1873],[1266,1876,1869],[1267,1877,1876],[1268,1878,1877],[1398,2008,1878],[1269,1879,1880],[1270,1880,1881],[1271,1881,1882],[1272,1882,1883],[1273,1883,1884],[1274,1884,2012],[1277,1887,1886],[1276,1886,1885],[1275,1885,1888],[1278,1888,1889],[1279,1889,1890],[1280,1890,1891],[1281,1891,1892],[1282,1892,1893],[1283,1893,1909],[1284,1894,1900],[1285,1895,1896],[1286,1896,1894],[1287,1897,1895],[1291,1901,1897],[1288,1898,1899],[1290,1900,1898],[1289,1899,1847],[1292,1902,1901],[1293,1903,1902],[1294,1904,1903],[1295,1905,1904],[1296,1906,1905],[1297,1907,1906],[1298,1908,1907],[1299,1909,1910],[1300,1910,1911],[1301,1911,1912],[1302,1912,1913],[1303,1913,1914],[1304,1914,1919],[1305,1915,1908],[1306,1916,1915],[1307,1917,1916],[1308,1918,1917],[1309,1919,1920],[1310,1920,1921],[1311,1921,1922],[1312,1922,1923],[1314,1924,1918],[1315,1925,1924],[1316,1926,1925],[1317,1927,1926],[1318,1928,1927],[1319,1929,1928],[1324,1934,1929],[1313,1923,1930],[1320,1930,1931],[1321,1931,1932],[1322,1932,1933],[1325,1935,1934],[1326,1936,1935],[1327,1937,1936],[1328,1938,1937],[1329,1939,1938],[1471,2081,1939],[1323,1933,1940],[1330,1940,1941],[1331,1941,1942],[1332,1942,2088],[1333,1943,1803],[1334,1944,1943],[1335,1945,1944],[1337,1947,1946],[1338,1948,1947],[1339,1949,1950],[1340,1950,1948],[1341,1951,1954],[1342,1952,1951],[1336,1946,1952],[1343,1953,1955],[1344,1954,1953],[1346,1956,1949],[1347,1957,1956],[1348,1958,1957],[1345,1955,1959],[1349,1959,1961],[1350,1960,1963],[1351,1961,1960],[1352,1962,1966],[1353,1963,1962],[1355,1965,1964],[1356,1966,1965],[1354,1964,1967],[1357,1967,1968],[1359,1969,1971],[1358,1968,1969],[1361,1971,1970],[1360,1970,1998],[1362,1972,1958],[1363,1973,1972],[1364,1974,1973],[1365,1975,1974],[1366,1976,1975],[1367,1977,1976],[1368,1978,1977],[1369,1979,1984],[1370,1980,1979],[1371,1981,1978],[1373,1983,1982],[1374,1984,1983],[1372,1982,1986],[1376,1986,1985],[1377,1987,1981],[1378,1988,1987],[1379,1989,1988],[1380,1990,1989],[1381,1991,1990],[1382,1992,1994],[1375,1985,1992],[1384,1994,1993],[1393,2003,1991],[1386,1996,2007],[1387,1997,1996],[1385,1995,1997],[1388,1998,2000],[1389,1999,2001],[1390,2000,1999],[1391,2001,1995],[1394,2004,2003],[1392,2002,2004],[1395,2005,2002],[1396,2006,2005],[1397,2007,2006],[1399,2009,2008],[1400,2010,2009],[1401,2011,2010],[1402,2012,2013],[1403,2013,2014],[1404,2014,2015],[1405,2015,2016],[1406,2016,2017],[1407,2017,2018],[1409,2019,2011],[1410,2020,2019],[1411,2021,2020],[1412,2022,2021],[1408,2018,2023],[1413,2023,2024],[1451,2061,2022],[1383,1993,2025],[1415,2025,2027],[1416,2026,2031],[1417,2027,2026],[1418,2028,2034],[1419,2029,2028],[1420,2030,2029],[1421,2031,2030],[1422,2032,1837],[1423,2033,2032],[1424,2034,2033],[1426,2036,2035],[1427,2037,2036],[1428,2038,2039],[1429,2039,2037],[1430,2040,2043],[1431,2041,2040],[1425,2035,2041],[1432,2042,2044],[1433,2043,2042],[1435,2045,2038],[1436,2046,2045],[1437,2047,2046],[1434,2044,2048],[1438,2048,2050],[1439,2049,2052],[1440,2050,2049],[1441,2051,2055],[1442,2052,2051],[1444,2054,2053],[1445,2055,2054],[1443,2053,2056],[1446,2056,2057],[1448,2058,2060],[1447,2057,2058],[1450,2060,2059],[1449,2059,2233],[1452,2062,2061],[1453,2063,2062],[1454,2064,2063],[1455,2065,2064],[1414,2024,2066],[1456,2066,2067],[1457,2067,2068],[1458,2068,2069],[1459,2069,2070],[1460,2070,2071],[1461,2071,2072],[1462,2072,2074],[1466,2076,2073],[1463,2073,2077],[1464,2074,2075],[1465,2075,2076],[1467,2077,2078],[1469,2079,2080],[1468,2078,2079],[1472,2082,2081],[1473,2083,2082],[1475,2085,2083],[1474,2084,2085],[1476,2086,2084],[1477,2087,2086],[1478,2088,2089],[1479,2089,2090],[1480,2090,2091],[1481,2091,2096],[1482,2092,2087],[1483,2093,2092],[1470,2080,2095],[1485,2095,2094],[1484,2094,2093],[1486,2096,2097],[1487,2097,2098],[1488,2098,2099],[1489,2099,2114],[1490,2100,2065],[1491,2101,2100],[1492,2102,2101],[1494,2104,2102],[1493,2103,2108],[1502,2112,2103],[1495,2105,2104],[1496,2106,2105],[1497,2107,2106],[1498,2108,2107],[1505,2115,2109],[1499,2109,2113],[1500,2110,2111],[1501,2111,2112],[1503,2113,2110],[1504,2114,2115],[1506,1509,1507],[1508,1515,1509],[1507,1509,1515],[1510,1513,1511],[1507,1513,1510],[1507,1510,1514],[1507,1515,1513],[1513,1515,1521],[1515,1516,1620],[1516,1518,1517],[1516,1517,1593],[1512,1513,1519],[1513,1521,1519],[1519,1521,1520],[1515,1522,1521],[1515,1535,1522],[1515,1620,1535],[1522,1524,1523],[1522,1526,1524],[1524,1526,1525],[1522,1530,1526],[1526,1528,1527],[1526,1530,1528],[1522,1534,1530],[1528,1530,1529],[1530,1532,1531],[1530,1534,1532],[1532,1534,1533],[1522,1535,1534],[1535,1630,1537],[1535,1537,1536],[1506,1507,2116],[1507,1514,2117],[1508,1509,2118],[1506,2119,1509],[1510,2124,1514],[1510,1511,2120],[1511,1513,2121],[1512,2123,1513],[1508,2125,1515],[1515,2126,1516],[1516,2128,1518],[1517,1518,2127],[1512,1519,2122],[1519,1520,2129],[1520,1521,2130],[1521,1522,2131],[1522,1523,2132],[1523,1524,2133],[1524,1525,2134],[1525,1526,2135],[1526,1527,2136],[1527,1528,2137],[1528,1529,2138],[1529,1530,2139],[1530,1531,2140],[1531,1532,2141],[1532,1533,2142],[1533,1534,2143],[1534,1535,2144],[1537,1629,2147],[1535,1536,2145],[1536,1537,2146],[1538,1541,1539],[1540,1546,1541],[1539,1541,1546],[1539,1544,1542],[1542,1544,1543],[1539,1542,1545],[1539,1546,1544],[1544,1546,1550],[1544,1548,1547],[1544,1550,1548],[1548,1550,1549],[1546,1554,1550],[1546,1551,1679],[1551,1553,1552],[1551,1552,1665],[1546,1679,1567],[1554,1556,1555],[1554,1558,1556],[1556,1558,1557],[1554,1562,1558],[1558,1560,1559],[1558,1562,1560],[1554,1566,1562],[1560,1562,1561],[1562,1564,1563],[1564,1566,1565],[1562,1566,1564],[1546,1567,1554],[1554,1567,1566],[1567,1569,1568],[1567,1702,1569],[1570,1573,1571],[1572,1578,1573],[1571,1573,1578],[1571,1576,1574],[1574,1576,1575],[1571,1574,1577],[1571,1578,1576],[1576,1578,1582],[1576,1580,1579],[1576,1582,1580],[1580,1582,1581],[1578,3634,1582],[1578,1583,1751],[1583,1585,1584],[1583,1584,1737],[1538,1539,2155],[1539,1545,2156],[1540,1541,2157],[1538,2158,1541],[1542,2162,1545],[1542,1543,2159],[1543,1544,2160],[1544,1547,2161],[1540,2163,1546],[1547,1548,2164],[1548,1549,2165],[1549,1550,2166],[1550,1554,2167],[1546,2168,1551],[1551,2170,1553],[1552,1553,2169],[1554,1555,2171],[1555,1556,2172],[1556,1557,2173],[1557,1558,2174],[1558,1559,2175],[1559,1560,2176],[1560,1561,2177],[1561,1562,2178],[1562,1563,2179],[1563,1564,2180],[1564,1565,2181],[1565,1566,2182],[1566,1567,2183],[1567,1568,2184],[1568,1569,2185],[1569,1701,2186],[1570,1571,2187],[1572,1573,2189],[1570,2190,1573],[1574,2194,1577],[1574,1575,2191],[1575,1576,2192],[1576,1579,2193],[1571,1577,2188],[1572,2195,1578],[1579,1580,2196],[1580,1581,2197],[1581,1582,2198],[1578,2200,1583],[1583,2202,1585],[1584,1585,2201],[1507,2117,2116],[1508,2118,2125],[1509,2119,2118],[1506,2116,2119],[1510,2120,2124],[1511,2121,2120],[1512,2122,2123],[1513,2123,2121],[1514,2124,2117],[1515,2125,2126],[1516,2126,2128],[1517,2127,2218],[1518,2128,2127],[1519,2129,2122],[1520,2130,2129],[1521,2131,2130],[1522,2132,2131],[1523,2133,2132],[1524,2134,2133],[1525,2135,2134],[1526,2136,2135],[1527,2137,2136],[1528,2138,2137],[1529,2139,2138],[1530,2140,2139],[1531,2141,2140],[1532,2142,2141],[1533,2143,2142],[1534,2144,2143],[1535,2145,2144],[1536,2146,2145],[1537,2147,2146],[1539,2156,2155],[1540,2157,2163],[1541,2158,2157],[1538,2155,2158],[1542,2159,2162],[1543,2160,2159],[1547,2164,2161],[1544,2161,2160],[1545,2162,2156],[1548,2165,2164],[1549,2166,2165],[1550,2167,2166],[1546,2163,2168],[1551,2168,2170],[1552,2169,2290],[1553,2170,2169],[1554,2171,2167],[1555,2172,2171],[1556,2173,2172],[1557,2174,2173],[1558,2175,2174],[1559,2176,2175],[1560,2177,2176],[1561,2178,2177],[1562,2179,2178],[1563,2180,2179],[1564,2181,2180],[1565,2182,2181],[1566,2183,2182],[1567,2184,2183],[1568,2185,2184],[1569,2186,2185],[1571,2188,2187],[1572,2189,2195],[1573,2190,2189],[1570,2187,2190],[1574,2191,2194],[1575,2192,2191],[1579,2196,2193],[1576,2193,2192],[1577,2194,2188],[1580,2197,2196],[1581,2198,2197],[1582,2199,2198],[1578,2195,2200],[1583,2200,2202],[1584,2201,2362],[1585,2202,2201],[1437,1605,1586],[1437,1613,1605],[1586,1588,1587],[1586,1590,1588],[1588,1590,1589],[1586,1601,1590],[1590,1592,1591],[1590,1601,1592],[1586,1605,1601],[1517,1594,1593],[1516,1593,1620],[1596,1600,1597],[1593,1598,1597],[1593,1597,1600],[1593,1600,1620],[1592,1601,1595],[1601,1603,1602],[1601,1605,1603],[1603,1605,1604],[1449,1609,1613],[1606,1613,1609],[1606,1608,1607],[1606,1607,1617],[1609,1611,1610],[1606,1609,1610],[1606,1610,1612],[1613,1617,1615],[1613,1615,1614],[1615,1617,1616],[1606,1617,1613],[1607,1618,1617],[1599,1619,1600],[1600,1619,1620],[1619,1621,1620],[1535,1620,1622],[1622,1624,1623],[1622,1623,1627],[1535,1622,1627],[1625,1627,1626],[1625,1630,1627],[1623,1628,1627],[1537,1630,1629],[1535,1627,1630],[1625,1631,1630],[1633,1637,1635],[1633,1635,1634],[1635,1640,1644],[1636,1639,1637],[1638,1640,1639],[1637,1639,1640],[1632,1637,1633],[1635,1637,1640],[1635,1642,1641],[1635,1644,1642],[1642,1644,1643],[1640,1645,1656],[1645,1647,1646],[1645,1646,1648],[1646,1649,1648],[1645,1648,1656],[1648,1652,1651],[1648,1651,1653],[1650,1653,1651],[1648,1653,1656],[1653,1655,1654],[1653,1654,1656],[1654,1657,1656],[1640,1658,1644],[1640,1656,1688],[1640,1688,1658],[1656,1684,1688],[1586,1587,2210],[1587,1588,2211],[1588,1589,2212],[1589,1590,2213],[1590,1591,2214],[1591,1592,2215],[1592,1595,2216],[1593,1594,2217],[1517,2218,1594],[1593,2222,1598],[1596,1597,2220],[1597,1598,2221],[1596,2224,1600],[1599,1600,2223],[1595,1601,2219],[1601,1602,2225],[1602,1603,2226],[1603,1604,2227],[1604,1605,2228],[1605,1613,2229],[1449,2233,1609],[1607,1608,2231],[1606,2232,1608],[1610,1611,2234],[1609,2235,1611],[1606,1612,2230],[1610,2236,1612],[1615,1616,2239],[1613,1614,2237],[1614,1615,2238],[1616,1617,2240],[1617,1618,2241],[1607,2242,1618],[1619,2245,1621],[1599,2243,1619],[1620,1621,2244],[1620,2246,1622],[1623,1624,2247],[1622,2248,1624],[1625,1626,2249],[1626,1627,2250],[1627,1628,2251],[1623,2252,1628],[1629,1630,2253],[1630,1631,2254],[1625,2255,1631],[1632,1633,2256],[1633,1634,2257],[1635,1641,2259],[1634,1635,2258],[1636,1637,2260],[1632,2261,1637],[1638,1639,2262],[1636,2263,1639],[1638,2264,1640],[1641,1642,2265],[1642,1643,2266],[1643,1644,2267],[1640,2269,1645],[1645,2271,1647],[1646,1647,2270],[1648,1649,2272],[1646,2273,1649],[1648,2276,1652],[1650,1651,2274],[1651,1652,2275],[1650,2277,1653],[1653,2279,1655],[1654,2281,1657],[1654,1655,2278],[1656,1657,2280],[1644,1658,2268],[1656,2308,1684],[1658,1660,1659],[1658,1662,1660],[1660,1662,1661],[1658,1672,1662],[1662,1664,1663],[1662,1672,1664],[1658,1676,1672],[1552,1666,1665],[1551,1665,1679],[1665,1669,1668],[1665,1668,1671],[1668,1670,1671],[1665,1671,1679],[1664,1672,1667],[1672,1674,1673],[1672,1676,1674],[1674,1676,1675],[1671,1678,1677],[1671,1677,1679],[1677,1680,1679],[1658,1688,1676],[1681,1688,1684],[1681,1683,1682],[1681,1682,1692],[1684,1686,1685],[1681,1684,1685],[1681,1685,1687],[1688,1692,1690],[1688,1690,1689],[1690,1692,1691],[1681,1692,1688],[1682,1693,1692],[1567,1679,1694],[1694,1696,1695],[1694,1695,1699],[1567,1694,1699],[1697,1699,1698],[1697,1702,1699],[1695,1700,1699],[1569,1702,1701],[1567,1699,1702],[1697,1703,1702],[1705,1709,1707],[1705,1707,1706],[1707,1712,1716],[1708,1711,1709],[1710,1712,1711],[1709,1711,1712],[1704,1709,1705],[1707,1709,1712],[1707,1714,1713],[1707,1716,1714],[1714,1716,1715],[1712,1717,1716],[1717,1719,1718],[1717,1718,1720],[1718,1721,1720],[1717,1720,1728],[1720,1723,1722],[1720,1722,1724],[1722,1725,1724],[1720,1724,1728],[1724,1727,1726],[1724,1726,1728],[1726,1729,1728],[1716,1717,1760],[1716,1748,1730],[1716,1760,1748],[1717,1728,1760],[1728,1756,1760],[1730,1732,1731],[1730,1734,1732],[1732,1734,1733],[1730,1744,1734],[1734,1736,1735],[1734,1744,1736],[1730,1748,1744],[1584,1738,1737],[1737,1741,1740],[1737,1740,1743],[1583,1737,1751],[1740,1742,1743],[1737,1743,1751],[1736,1744,1739],[1744,1746,1745],[1746,1748,1747],[1744,1748,1746],[1743,1750,1749],[1743,1749,1751],[1749,1752,1751],[1753,1755,1754],[1753,1764,1755],[1755,1760,1756],[1756,1758,1757],[1755,1756,1757],[1755,1757,1759],[1760,1762,1761],[1760,1764,1762],[1762,1764,1763],[1755,1764,1760],[1753,1765,1764],[1658,1659,2282],[1659,1660,2283],[1660,1661,2284],[1661,1662,2285],[1662,1663,2286],[1663,1664,2287],[1665,1666,2289],[1552,2290,1666],[1664,1667,2288],[1665,2293,1669],[1668,2294,1670],[1668,1669,2292],[1670,2295,1671],[1671,2302,1678],[1667,1672,2291],[1672,1673,2296],[1673,1674,2297],[1674,1675,2298],[1675,1676,2299],[1677,1678,2301],[1679,1680,2303],[1677,2304,1680],[1676,1688,2300],[1682,1683,2306],[1681,2307,1683],[1685,1686,2309],[1684,2310,1686],[1681,1687,2305],[1685,2311,1687],[1688,1689,2312],[1689,1690,2313],[1690,1691,2314],[1691,1692,2315],[1692,1693,2316],[1682,2317,1693],[1679,2318,1694],[1695,1696,2319],[1694,2320,1696],[1697,1698,2321],[1698,1699,2322],[1699,1700,2323],[1695,2324,1700],[1701,1702,2325],[1702,1703,2326],[1697,2327,1703],[1704,1705,2328],[1705,1706,2329],[1707,1713,2331],[1706,1707,2330],[1708,1709,2332],[1704,2333,1709],[1710,1711,2334],[1708,2335,1711],[1710,2336,1712],[1713,1714,2337],[1714,1715,2338],[1715,1716,2339],[1712,2341,1717],[1717,2343,1719],[1718,1719,2342],[1720,1721,2344],[1718,2345,1721],[1720,2347,1723],[1722,2349,1725],[1722,1723,2346],[1724,1725,2348],[1724,2351,1727],[1726,1727,2350],[1728,1729,2352],[1726,2353,1729],[1716,1730,2340],[1728,2380,1756],[1730,1731,2354],[1731,1732,2355],[1732,1733,2356],[1733,1734,2357],[1734,1735,2358],[1735,1736,2359],[1737,1738,2361],[1584,2362,1738],[1736,1739,2360],[1737,2365,1741],[1740,2366,1742],[1740,1741,2364],[1742,2367,1743],[1743,2374,1750],[1739,1744,2363],[1744,1745,2368],[1745,1746,2369],[1746,1747,2370],[1747,1748,2371],[1748,1760,2372],[1749,1750,2373],[1751,1752,2375],[1749,2376,1752],[1753,1754,2377],[1754,1755,2378],[1757,1758,2381],[1756,2382,1758],[1755,1759,2379],[1757,2383,1759],[1760,1761,2384],[1761,1762,2385],[1762,1763,2386],[1763,1764,2387],[1764,1765,2388],[1753,2389,1765],[1586,2210,2047],[1587,2211,2210],[1588,2212,2211],[1589,2213,2212],[1590,2214,2213],[1591,2215,2214],[1592,2216,2215],[1593,2217,2222],[1594,2218,2217],[1595,2219,2216],[1597,2221,2220],[1598,2222,2221],[1596,2220,2224],[1600,2224,2223],[1601,2225,2219],[1602,2226,2225],[1603,2227,2226],[1604,2228,2227],[1605,2229,2228],[1613,2237,2229],[1607,2231,2242],[1608,2232,2231],[1606,2230,2232],[1609,2233,2235],[1610,2234,2236],[1611,2235,2234],[1612,2236,2230],[1614,2238,2237],[1615,2239,2238],[1616,2240,2239],[1617,2241,2240],[1618,2242,2241],[1619,2243,2245],[1599,2223,2243],[1621,2245,2244],[1620,2244,2246],[1622,2246,2248],[1624,2248,2247],[1626,2250,2249],[1627,2251,2250],[1628,2252,2251],[1623,2247,2252],[1629,2253,2147],[1630,2254,2253],[1631,2255,2254],[1625,2249,2255],[1633,2257,2256],[1634,2258,2257],[1641,2265,2259],[1635,2259,2258],[1636,2260,2263],[1637,2261,2260],[1638,2262,2264],[1639,2263,2262],[1632,2256,2261],[1642,2266,2265],[1643,2267,2266],[1644,2268,2267],[1640,2264,2269],[1645,2269,2271],[1646,2270,2273],[1647,2271,2270],[1648,2272,2276],[1649,2273,2272],[1651,2275,2274],[1652,2276,2275],[1650,2274,2277],[1653,2277,2279],[1654,2278,2281],[1655,2279,2278],[1657,2281,2280],[1658,2282,2268],[1656,2280,2308],[1659,2283,2282],[1660,2284,2283],[1661,2285,2284],[1662,2286,2285],[1663,2287,2286],[1664,2288,2287],[1665,2289,2293],[1666,2290,2289],[1667,2291,2288],[1668,2292,2294],[1669,2293,2292],[1670,2294,2295],[1671,2295,2302],[1672,2296,2291],[1673,2297,2296],[1674,2298,2297],[1675,2299,2298],[1676,2300,2299],[1677,2301,2304],[1678,2302,2301],[1680,2304,2303],[1688,2312,2300],[1679,2303,2318],[1683,2307,2306],[1681,2305,2307],[1684,2308,2310],[1686,2310,2309],[1687,2311,2305],[1685,2309,2311],[1689,2313,2312],[1690,2314,2313],[1691,2315,2314],[1692,2316,2315],[1693,2317,2316],[1682,2306,2317],[1694,2318,2320],[1696,2320,2319],[1698,2322,2321],[1699,2323,2322],[1700,2324,2323],[1695,2319,2324],[1701,2325,2186],[1702,2326,2325],[1703,2327,2326],[1697,2321,2327],[1705,2329,2328],[1706,2330,2329],[1713,2337,2331],[1707,2331,2330],[1708,2332,2335],[1709,2333,2332],[1710,2334,2336],[1711,2335,2334],[1704,2328,2333],[1714,2338,2337],[1715,2339,2338],[1716,2340,2339],[1712,2336,2341],[1717,2341,2343],[1718,2342,2345],[1719,2343,2342],[1720,2344,2347],[1721,2345,2344],[1722,2346,2349],[1723,2347,2346],[1725,2349,2348],[1724,2348,2351],[1726,2350,2353],[1727,2351,2350],[1729,2353,2352],[1730,2354,2340],[1728,2352,2380],[1731,2355,2354],[1732,2356,2355],[1733,2357,2356],[1734,2358,2357],[1735,2359,2358],[1736,2360,2359],[1738,2362,2361],[1739,2363,2360],[1737,2361,2365],[1740,2364,2366],[1741,2365,2364],[1742,2366,2367],[1743,2367,2374],[1744,2368,2363],[1745,2369,2368],[1746,2370,2369],[1747,2371,2370],[1748,2372,2371],[1760,2384,2372],[1749,2373,2376],[1750,2374,2373],[1752,2376,2375],[1754,2378,2377],[1755,2379,2378],[1756,2380,2382],[1758,2382,2381],[1759,2383,2379],[1757,2381,2383],[1761,2385,2384],[1762,2386,2385],[1764,2388,2387],[1765,2389,2388],[1753,2377,2389],[1763,2387,2386],[1766,1768,1767],[1766,1770,1768],[1766,1769,1770],[1768,1770,1772],[1768,1772,1771],[1770,1796,1772],[1773,1774,1776],[1775,1776,1782],[1774,1782,1776],[1777,1778,1780],[1774,1777,1780],[1779,1783,1780],[1774,1781,1777],[1774,1780,1782],[1780,1785,1782],[1780,1783,1785],[1783,1784,1785],[1782,1785,1786],[1786,1787,1788],[1786,1849,1787],[1785,1802,1786],[1785,1789,1802],[1789,1790,1791],[1789,1791,1793],[1791,1792,1793],[1789,1793,1798],[1793,1794,1795],[1793,1795,1798],[1789,1798,1802],[1786,1802,1859],[1802,1804,1859],[1795,1797,1798],[1798,1799,1800],[1798,1800,1802],[1800,1801,1802],[1803,1944,1804],[1803,1804,1805],[1806,1807,1809],[1808,1809,1815],[1807,1815,1809],[1810,1811,1813],[1807,1810,1813],[1812,1816,1813],[1807,1814,1810],[1807,1813,1815],[1813,1818,1815],[1813,1816,1818],[1816,1817,1818],[1815,1818,1819],[1819,1820,1821],[1819,1979,1820],[1818,1822,1834],[1818,1834,1819],[1819,1834,2025],[1822,1823,1824],[1822,1824,1826],[1824,1825,1826],[1822,1826,1830],[1826,1827,1828],[1826,1828,1830],[1822,1830,1834],[1828,1829,1830],[1830,1831,1832],[1830,1832,1834],[1832,1833,1834],[1834,1835,2025],[1835,1837,2033],[1835,1836,1837],[1838,1841,1887],[1839,1840,1841],[1840,1887,1841],[1840,1898,1887],[1842,1843,1844],[1844,1845,1867],[1840,1846,1842],[1840,1842,1844],[1840,1847,1899],[1840,1899,1898],[1840,1844,1871],[1844,1870,1871],[1840,1848,1847],[1840,1871,1848],[1787,1849,1850],[1786,1857,1849],[1851,1852,1855],[1849,1852,1853],[1849,1855,1852],[1849,1857,1855],[1854,1855,1856],[1855,1857,1856],[1856,1857,1858],[1786,1859,1857],[1859,1860,1861],[1859,1864,1860],[1804,1864,1859],[1862,1863,1864],[1862,1864,1944],[1860,1864,1865],[1866,1868,1867],[1844,1867,1868],[1844,1868,1873],[1868,1869,1876],[1844,1872,1870],[1844,1875,1872],[1844,1873,1875],[1868,1874,1873],[1868,1879,1874],[1868,1880,1879],[1868,1876,1878],[1868,1878,1881],[1876,1877,1878],[1868,1881,1880],[1878,1882,1881],[1878,1883,1882],[1878,1884,1883],[1878,2012,1884],[1885,1886,1887],[1885,1887,1889],[1885,1889,1888],[1887,1895,1889],[1889,1895,1897],[1889,1897,1901],[1889,1891,1890],[1889,1892,1891],[1889,1902,1892],[1892,1909,1893],[1889,1901,1902],[1892,1902,1903],[1892,1903,1904],[1892,1905,1909],[1892,1904,1905],[1905,1906,1909],[1887,1898,1900],[1887,1900,1894],[1887,1894,1896],[1887,1896,1895],[1906,1907,1909],[1907,1908,1909],[1909,1911,1910],[1909,1913,1911],[1908,1913,1909],[1911,1913,1912],[1913,1919,1914],[1908,1915,1913],[1913,1915,1916],[1913,1916,1917],[1913,1917,1918],[1913,1918,1921],[1918,1924,1921],[1921,1924,1925],[1913,1921,1919],[1919,1921,1920],[1921,1923,1922],[1921,1931,1923],[1921,1925,1926],[1921,1926,1927],[1921,1927,1931],[1923,1931,1930],[1927,1928,1931],[1928,1929,1931],[1929,1934,1931],[1931,1934,1935],[1931,1933,1932],[1931,1941,1933],[1935,1936,1941],[1936,1937,1941],[1931,1935,1941],[1933,1941,1940],[1937,1938,1941],[1938,1939,1941],[1941,2088,1942],[1803,1943,1944],[1804,1944,1864],[1862,1944,1945],[1947,1948,1950],[1947,1950,1952],[1949,1956,1950],[1950,1958,1955],[1951,1952,1954],[1953,1954,1955],[1952,1955,1954],[1946,1947,1952],[1950,1955,1952],[1950,1956,1958],[1956,1957,1958],[1955,1958,1959],[1958,1991,1959],[1959,1960,1961],[1959,1962,1960],[1960,1962,1963],[1959,1970,1962],[1964,1965,1967],[1962,1965,1966],[1962,1967,1965],[1962,1970,1967],[1967,1969,1968],[1967,1970,1969],[1969,1970,1971],[1959,1998,1970],[1958,1972,1991],[1959,1991,1998],[1972,1973,1974],[1972,1974,1976],[1974,1975,1976],[1972,1976,1987],[1976,1977,1978],[1976,1978,1987],[1972,1987,1991],[1820,1979,1980],[1819,1993,1979],[1982,1983,1986],[1979,1983,1984],[1979,1986,1983],[1979,1993,1986],[1985,1986,1992],[1978,1981,1987],[1987,1988,1989],[1987,1989,1991],[1989,1990,1991],[1986,1993,1992],[1992,1993,1994],[1991,2003,1998],[1995,1998,2003],[1995,1996,1997],[1995,2006,1996],[1998,1999,2000],[1995,1999,1998],[1995,2001,1999],[2002,2006,2003],[2002,2003,2004],[2002,2005,2006],[1995,2003,2006],[1996,2006,2007],[1878,2008,2009],[1878,2009,2011],[1878,2011,2012],[2009,2010,2011],[2011,2013,2012],[2011,2014,2013],[2011,2015,2014],[2011,2016,2015],[2011,2019,2020],[2011,2020,2022],[2020,2021,2022],[2011,2022,2016],[2016,2022,2017],[2017,2022,2018],[2018,2022,2023],[2022,2024,2023],[2024,2064,2066],[2022,2064,2024],[2064,2067,2066],[1819,2025,1993],[2025,2026,2027],[2025,2030,2026],[1835,2030,2025],[2028,2029,2030],[2028,2030,2033],[2026,2030,2031],[1837,2032,2033],[1835,2033,2030],[2028,2033,2034],[2036,2037,2039],[2036,2039,2041],[2038,2045,2039],[2039,2047,2044],[2040,2041,2043],[2042,2043,2044],[2041,2044,2043],[2035,2036,2041],[2039,2044,2041],[2039,2045,2047],[2045,2046,2047],[2044,2047,2048],[2047,2237,2048],[2048,2049,2050],[2048,2051,2049],[2049,2051,2052],[2048,2059,2051],[2053,2054,2056],[2051,2054,2055],[2051,2056,2054],[2051,2059,2056],[2056,2058,2057],[2056,2059,2058],[2058,2059,2060],[2048,2237,2059],[2022,2061,2062],[2022,2062,2064],[2062,2063,2064],[2064,2065,2100],[2064,2068,2067],[2064,2069,2068],[2079,2112,2080],[2084,2098,2085],[1939,2081,2090],[2081,2082,2090],[2082,2083,2090],[1939,2090,1941],[1941,2090,2088],[2088,2090,2089],[2083,2085,2090],[2085,2098,2090],[2090,2096,2091],[2084,2086,2098],[2086,2087,2098],[2087,2092,2098],[2093,2094,2109],[2094,2095,2109],[2080,2109,2095],[2092,2093,2109],[2092,2109,2098],[2090,2098,2096],[2096,2098,2097],[2098,2109,2114],[2098,2114,2099],[2064,2102,2069],[2069,2102,2070],[2070,2102,2071],[2071,2102,2072],[2072,2102,2074],[2064,2100,2102],[2100,2101,2102],[2074,2102,2106],[2074,2106,2075],[2075,2106,2076],[2073,2076,2106],[2073,2112,2077],[2078,2112,2079],[2077,2112,2078],[2073,2106,2112],[2106,2108,2112],[2103,2112,2108],[2102,2104,2105],[2102,2105,2106],[2106,2107,2108],[2080,2112,2109],[2109,2115,2114],[2109,2112,2110],[2110,2112,2111],[2109,2110,2113],[2116,2117,2119],[2118,2119,2125],[2117,2125,2119],[2120,2121,2123],[2117,2120,2123],[2117,2124,2120],[2117,2123,2125],[2123,2131,2125],[2125,2244,2126],[2126,2127,2128],[2126,2217,2127],[2122,2129,2123],[2123,2129,2131],[2129,2130,2131],[2125,2131,2132],[2125,2132,2145],[2125,2145,2244],[2132,2133,2134],[2132,2134,2136],[2134,2135,2136],[2132,2136,2140],[2136,2137,2138],[2136,2138,2140],[2132,2140,2144],[2138,2139,2140],[2140,2141,2142],[2140,2142,2144],[2142,2143,2144],[2132,2144,2145],[2145,2147,2254],[2145,2146,2147],[1111,2148,2151],[2148,2149,2150],[2148,2150,2151],[1111,2151,2153],[2151,2152,2153],[1111,2203,2148],[2148,2204,2149],[2149,2205,2150],[2150,2206,2151],[2151,2207,2152],[2152,2208,2153],[2153,2209,2154],[2155,2156,2158],[2157,2158,2163],[2156,2163,2158],[2156,2159,2161],[2159,2160,2161],[2156,2162,2159],[2156,2161,2163],[2161,2167,2163],[2161,2164,2165],[2161,2165,2167],[2165,2166,2167],[2163,2167,2171],[2163,2303,2168],[2168,2169,2170],[2168,2289,2169],[2163,2184,2303],[2171,2172,2173],[2171,2173,2175],[2173,2174,2175],[2171,2175,2179],[2175,2176,2177],[2175,2177,2179],[2171,2179,2183],[2177,2178,2179],[2179,2180,2181],[2181,2182,2183],[2179,2181,2183],[2163,2171,2184],[2171,2183,2184],[2184,2185,2186],[2184,2186,2326],[2187,2188,2190],[2189,2190,2195],[2188,2195,2190],[2188,2191,2193],[2191,2192,2193],[2188,2194,2191],[2188,2193,2195],[2193,2199,2195],[2193,2196,2197],[2193,2197,2199],[2197,2198,2199],[2195,2199,4084],[2195,2375,2200],[2200,2201,2202],[2200,2361,2201],[1111,1155,2203],[2148,2203,2204],[2149,2204,2205],[2150,2205,2206],[2152,2207,2208],[2151,2206,2207],[2153,2208,2209],[1155,2206,2203],[2203,2205,2204],[2203,2206,2205],[1155,2208,2206],[2206,2208,2207],[2047,2210,2229],[2047,2229,2237],[2210,2211,2212],[2210,2212,2214],[2212,2213,2214],[2210,2214,2225],[2214,2215,2216],[2214,2216,2225],[2210,2225,2229],[2127,2217,2218],[2126,2244,2217],[2220,2221,2224],[2217,2221,2222],[2217,2224,2221],[2217,2244,2224],[2216,2219,2225],[2225,2226,2227],[2225,2227,2229],[2227,2228,2229],[2059,2237,2233],[2230,2233,2237],[2230,2231,2232],[2230,2241,2231],[2233,2234,2235],[2230,2234,2233],[2230,2236,2234],[2237,2239,2241],[2237,2238,2239],[2239,2240,2241],[2230,2237,2241],[2231,2241,2242],[2223,2224,2243],[2224,2244,2243],[2243,2244,2245],[2145,2246,2244],[2246,2247,2248],[2246,2251,2247],[2145,2251,2246],[2249,2250,2251],[2249,2251,2254],[2247,2251,2252],[2147,2253,2254],[2145,2254,2251],[2249,2254,2255],[2257,2259,2261],[2257,2258,2259],[2259,2268,2264],[2260,2261,2263],[2262,2263,2264],[2261,2264,2263],[2256,2257,2261],[2259,2264,2261],[2259,2265,2266],[2259,2266,2268],[2266,2267,2268],[2264,2280,2269],[2269,2270,2271],[2269,2272,2270],[2270,2272,2273],[2269,2280,2272],[2272,2275,2276],[2272,2277,2275],[2274,2275,2277],[2272,2280,2277],[2277,2278,2279],[2277,2280,2278],[2278,2280,2281],[2264,2268,2282],[2264,2312,2280],[2264,2282,2312],[2280,2312,2308],[2282,2283,2284],[2282,2284,2286],[2284,2285,2286],[2282,2286,2296],[2286,2287,2288],[2286,2288,2296],[2282,2296,2300],[2169,2289,2290],[2168,2303,2289],[2289,2292,2293],[2289,2295,2292],[2292,2295,2294],[2289,2303,2295],[2288,2291,2296],[2296,2297,2298],[2296,2298,2300],[2298,2299,2300],[2295,2301,2302],[2295,2303,2301],[2301,2303,2304],[2282,2300,2312],[2305,2308,2312],[2305,2306,2307],[2305,2316,2306],[2308,2309,2310],[2305,2309,2308],[2305,2311,2309],[2312,2314,2316],[2312,2313,2314],[2314,2315,2316],[2305,2312,2316],[2306,2316,2317],[2184,2318,2303],[2318,2319,2320],[2318,2323,2319],[2184,2323,2318],[2321,2322,2323],[2321,2323,2326],[2319,2323,2324],[2186,2325,2326],[2184,2326,2323],[2321,2326,2327],[2329,2331,2333],[2329,2330,2331],[2331,2340,2336],[2332,2333,2335],[2334,2335,2336],[2333,2336,2335],[2328,2329,2333],[2331,2336,2333],[2331,2337,2338],[2331,2338,2340],[2338,2339,2340],[2336,2340,2341],[2341,2342,2343],[2341,2344,2342],[2342,2344,2345],[2341,2352,2344],[2344,2346,2347],[2344,2348,2346],[2346,2348,2349],[2344,2352,2348],[2348,2350,2351],[2348,2352,2350],[2350,2352,2353],[2340,2384,2341],[2340,2354,2372],[2340,2372,2384],[2341,2384,2352],[2352,2384,2380],[2354,2355,2356],[2354,2356,2358],[2356,2357,2358],[2354,2358,2368],[2358,2359,2360],[2358,2360,2368],[2354,2368,2372],[2201,2361,2362],[2361,2364,2365],[2361,2367,2364],[2200,2375,2361],[2364,2367,2366],[2361,2375,2367],[2360,2363,2368],[2368,2369,2370],[2370,2371,2372],[2368,2370,2372],[2367,2373,2374],[2367,2375,2373],[2373,2375,2376],[2377,2378,2379],[2377,2379,2388],[2379,2380,2384],[2380,2381,2382],[2379,2381,2380],[2379,2383,2381],[2384,2385,2386],[2384,2386,2388],[2386,2387,2388],[2379,2384,2388],[2377,2388,2389],[2390,2392,2391],[2390,2394,2392],[2390,2397,2394],[2392,2394,2393],[2394,2397,2400],[2390,2396,2395],[2390,2395,2397],[2395,2398,2397],[2399,2402,2400],[2394,2402,2401],[2394,2400,2402],[2397,2429,2400],[2397,2496,2429],[2397,2403,2414],[2403,2404,2406],[2405,2407,2406],[2403,2406,2407],[2407,2409,2408],[2407,2408,2410],[2403,2407,2414],[2408,2411,2410],[2407,2410,2414],[2410,2413,2412],[2410,2412,2414],[2412,2415,2414],[2397,2414,2496],[2414,2490,2496],[2392,2393,2844],[2390,2391,2842],[2391,2392,2843],[2393,2394,2845],[2394,2401,2846],[2395,2850,2398],[2395,2396,2847],[2390,2848,2396],[2397,2398,2849],[2399,2400,2851],[2401,2402,2853],[2399,2854,2402],[2400,2429,2852],[2397,2855,2403],[2403,2856,2404],[2404,2858,2406],[2405,2859,2407],[2405,2406,2857],[2408,2409,2860],[2407,2861,2409],[2408,2863,2411],[2410,2865,2413],[2410,2411,2862],[2412,2413,2864],[2414,2415,2866],[2412,2867,2415],[2414,2983,2490],[2416,2418,2417],[2416,2417,2419],[2417,2420,2419],[2416,2422,2421],[2416,2424,2422],[2416,2419,2424],[2422,2424,2423],[2419,2428,2424],[2424,2426,2425],[2424,2428,2426],[2426,2428,2427],[2419,2435,2453],[2419,2455,2428],[2419,2453,2468],[2429,2431,2430],[2429,2433,2431],[2431,2433,2432],[2429,2442,2433],[2433,2440,2434],[2433,2442,2440],[2429,2450,2442],[2435,2436,2438],[2437,2439,2438],[2435,2438,2439],[2440,2442,2441],[2439,2444,2443],[2439,2443,2445],[2435,2439,2453],[2443,2446,2445],[2439,2445,2453],[2442,2448,2447],[2442,2450,2448],[2448,2450,2449],[2445,2452,2451],[2445,2451,2453],[2451,2454,2453],[2429,2496,2450],[2419,2468,2455],[2455,2457,2456],[2457,2459,2458],[2455,2459,2457],[2455,2463,2459],[2459,2461,2460],[2455,2467,2463],[2461,2463,2462],[2459,2463,2461],[2463,2465,2464],[2463,2467,2465],[2465,2467,2466],[2455,2468,2467],[2453,2472,2468],[2468,2477,2478],[2468,2470,2469],[2470,2478,2471],[2468,2478,2470],[2472,2473,2475],[2474,2477,2475],[2472,2475,2477],[2468,2472,2477],[2476,2480,2477],[2478,2480,2479],[2477,2480,2478],[2481,2483,2482],[2481,2485,2483],[2481,2488,2485],[2483,2485,2484],[2485,2488,2513],[2481,2487,2486],[2481,2486,2488],[2486,2489,2488],[2490,2491,2493],[2490,2493,2495],[2492,2495,2493],[2495,2502,2500],[2490,2495,2496],[2494,2502,2495],[2495,2500,2496],[2496,2498,2497],[2498,2500,2499],[2496,2500,2498],[2500,2502,2501],[2488,2503,2557],[2503,2504,2506],[2505,2509,2506],[2503,2506,2509],[2507,2509,2508],[2507,2510,2509],[2503,2509,2557],[2507,2511,2510],[2509,2510,2557],[2512,2515,2513],[2485,2515,2514],[2485,2513,2515],[2488,2529,2513],[2488,2565,2529],[2516,2520,2517],[2516,2518,2520],[2516,2519,2518],[2520,2522,2521],[2520,2524,2522],[2518,2524,2520],[2522,2524,2523],[2518,2528,2524],[2524,2526,2525],[2524,2528,2526],[2526,2528,2527],[2529,2531,2530],[2531,2533,2532],[2529,2533,2531],[2529,2541,2533],[2533,2539,2534],[2529,2550,2541],[2529,2565,2550],[2535,2536,2538],[2537,2544,2538],[2535,2538,2544],[2539,2541,2540],[2533,2541,2539],[2542,2544,2543],[2542,2545,2544],[2535,2544,2554],[2542,2546,2545],[2544,2545,2554],[2541,2548,2547],[2541,2550,2548],[2548,2550,2549],[2545,2552,2551],[2545,2551,2554],[2551,2553,2554],[2510,2556,2555],[2510,2555,2557],[2555,2558,2557],[2488,2557,2565],[2557,2559,2565],[2559,2560,2562],[2561,2564,2562],[2559,2562,2564],[2559,2564,2565],[2563,2571,2564],[2564,2569,2565],[2565,2567,2566],[2567,2569,2568],[2565,2569,2567],[2569,2571,2570],[2564,2571,2569],[2417,2418,2910],[2416,2911,2418],[2419,2420,2912],[2417,2913,2420],[2422,2423,2915],[2416,2421,2909],[2421,2422,2914],[2423,2424,2916],[2424,2425,2917],[2425,2426,2918],[2426,2427,2919],[2427,2428,2920],[2419,2928,2435],[2428,2455,2921],[2429,2430,2922],[2430,2431,2923],[2431,2432,2924],[2432,2433,2925],[2433,2434,2926],[2434,2440,2927],[2435,2929,2436],[2437,2932,2439],[2437,2438,2930],[2436,2931,2438],[2440,2441,2933],[2441,2442,2934],[2442,2447,2935],[2443,2444,2936],[2439,2937,2444],[2445,2446,2938],[2443,2939,2446],[2447,2448,2940],[2448,2449,2941],[2449,2450,2942],[2451,2452,2944],[2445,2945,2452],[2453,2454,2946],[2451,2947,2454],[2450,2496,2943],[2455,2456,2948],[2456,2457,2949],[2457,2458,2950],[2458,2459,2951],[2459,2460,2952],[2460,2461,2953],[2461,2462,2954],[2462,2463,2955],[2463,2464,2956],[2464,2465,2957],[2465,2466,2958],[2466,2467,2959],[2467,2468,2960],[2453,2965,2472],[2471,2478,2964],[2468,2469,2961],[2469,2470,2962],[2470,2471,2963],[2473,2968,2475],[2472,2966,2473],[2474,2970,2477],[2474,2475,2967],[2476,2973,2480],[2476,2477,2969],[2478,2479,2971],[2479,2480,2972],[2483,2484,2976],[2481,2482,2974],[2482,2483,2975],[2484,2485,2977],[2485,2514,2978],[2486,2982,2489],[2486,2487,2979],[2481,2980,2487],[2488,2489,2981],[2491,2986,2493],[2490,2984,2491],[2492,2988,2495],[2492,2493,2985],[2494,2995,2502],[2494,2495,2987],[2499,2500,2992],[2496,2497,2989],[2497,2498,2990],[2498,2499,2991],[2500,2501,2993],[2501,2502,2994],[2488,2996,2503],[2503,2997,2504],[2504,2999,2506],[2505,3002,2509],[2505,2506,2998],[2507,2508,3000],[2508,2509,3001],[2510,2511,3003],[2507,3004,2511],[2512,2513,3005],[2514,2515,3007],[2512,3008,2515],[2513,2529,3006],[2516,2517,3009],[2517,2520,3010],[2518,2519,3011],[2516,3012,2519],[2522,2523,3015],[2520,2521,3013],[2521,2522,3014],[2523,2524,3016],[2524,2525,3017],[2525,2526,3018],[2526,2527,3019],[2527,2528,3020],[2518,3028,2535],[2529,2530,3022],[2530,2531,3023],[2531,2532,3024],[2532,2533,3025],[2533,2534,3026],[2534,2539,3027],[2535,3029,2536],[2537,3037,2544],[2537,2538,3030],[2536,3031,2538],[2539,2540,3032],[2540,2541,3033],[2541,2547,3034],[2542,2543,3035],[2543,2544,3036],[2545,2546,3038],[2542,3039,2546],[2547,2548,3040],[2548,2549,3041],[2549,2550,3042],[2551,2552,3044],[2545,3045,2552],[2553,3047,2554],[2551,3046,2553],[2550,2565,3043],[2555,2556,3048],[2510,3049,2556],[2557,2558,3050],[2555,3051,2558],[2557,3052,2559],[2560,3055,2562],[2559,3053,2560],[2561,3057,2564],[2561,2562,3054],[2563,3064,2571],[2563,2564,3056],[2565,2566,3058],[2566,2567,3059],[2567,2568,3060],[2568,2569,3061],[2569,2570,3062],[2570,2571,3063],[2390,2842,2848],[2393,2845,2844],[2391,2843,2842],[2392,2844,2843],[2394,2846,2845],[2401,2853,2846],[2395,2847,2850],[2396,2848,2847],[2398,2850,2849],[2399,2851,2854],[2400,2852,2851],[2402,2854,2853],[2397,2849,2855],[2429,2922,2852],[2403,2855,2856],[2404,2856,2858],[2405,2857,2859],[2406,2858,2857],[2408,2860,2863],[2409,2861,2860],[2407,2859,2861],[2410,2862,2865],[2411,2863,2862],[2412,2864,2867],[2413,2865,2864],[2415,2867,2866],[2414,2866,2983],[2416,2909,2911],[2417,2910,2913],[2418,2911,2910],[2420,2913,2912],[2421,2914,2909],[2422,2915,2914],[2423,2916,2915],[2424,2917,2916],[2425,2918,2917],[2426,2919,2918],[2427,2920,2919],[2428,2921,2920],[2419,2912,2928],[2430,2923,2922],[2431,2924,2923],[2432,2925,2924],[2433,2926,2925],[2434,2927,2926],[2440,2933,2927],[2435,2928,2929],[2436,2929,2931],[2437,2930,2932],[2438,2931,2930],[2441,2934,2933],[2442,2935,2934],[2443,2936,2939],[2444,2937,2936],[2439,2932,2937],[2445,2938,2945],[2446,2939,2938],[2447,2940,2935],[2448,2941,2940],[2449,2942,2941],[2450,2943,2942],[2451,2944,2947],[2452,2945,2944],[2454,2947,2946],[2453,2946,2965],[2455,2948,2921],[2456,2949,2948],[2457,2950,2949],[2458,2951,2950],[2459,2952,2951],[2460,2953,2952],[2461,2954,2953],[2462,2955,2954],[2463,2956,2955],[2464,2957,2956],[2465,2958,2957],[2466,2959,2958],[2467,2960,2959],[2468,2961,2960],[2478,2971,2964],[2469,2962,2961],[2470,2963,2962],[2471,2964,2963],[2473,2966,2968],[2472,2965,2966],[2474,2967,2970],[2475,2968,2967],[2476,2969,2973],[2477,2970,2969],[2479,2972,2971],[2480,2973,2972],[2481,2974,2980],[2482,2975,2974],[2483,2976,2975],[2484,2977,2976],[2485,2978,2977],[2486,2979,2982],[2487,2980,2979],[2489,2982,2981],[2488,2981,2996],[2496,2989,2943],[2491,2984,2986],[2490,2983,2984],[2492,2985,2988],[2493,2986,2985],[2494,2987,2995],[2495,2988,2987],[2500,2993,2992],[2497,2990,2989],[2498,2991,2990],[2499,2992,2991],[2501,2994,2993],[2502,2995,2994],[2503,2996,2997],[2504,2997,2999],[2505,2998,3002],[2506,2999,2998],[2507,3000,3004],[2508,3001,3000],[2509,3002,3001],[2510,3003,3049],[2511,3004,3003],[2512,3005,3008],[2513,3006,3005],[2514,3007,2978],[2515,3008,3007],[2529,3022,3006],[2520,3013,3010],[2516,3009,3012],[2517,3010,3009],[2519,3012,3011],[2521,3014,3013],[2522,3015,3014],[2523,3016,3015],[2524,3017,3016],[2525,3018,3017],[2526,3019,3018],[2527,3020,3019],[2528,3021,3020],[2518,3011,3028],[2530,3023,3022],[2531,3024,3023],[2532,3025,3024],[2533,3026,3025],[2534,3027,3026],[2539,3032,3027],[2535,3028,3029],[2536,3029,3031],[2537,3030,3037],[2538,3031,3030],[2540,3033,3032],[2541,3034,3033],[2542,3035,3039],[2543,3036,3035],[2544,3037,3036],[2545,3038,3045],[2546,3039,3038],[2547,3040,3034],[2548,3041,3040],[2549,3042,3041],[2550,3043,3042],[2552,3045,3044],[2553,3046,3047],[2551,3044,3046],[2555,3048,3051],[2556,3049,3048],[2558,3051,3050],[2557,3050,3052],[2560,3053,3055],[2559,3052,3053],[2561,3054,3057],[2562,3055,3054],[2563,3056,3064],[2564,3057,3056],[2565,3058,3043],[2569,3062,3061],[2566,3059,3058],[2567,3060,3059],[2568,3061,3060],[2570,3063,3062],[2571,3064,3063],[2518,2572,2528],[2518,2535,2572],[2535,2585,2572],[2535,2554,2589],[2535,2589,2585],[2572,2574,2573],[2574,2576,2575],[2572,2576,2574],[2572,2580,2576],[2576,2578,2577],[2572,2584,2580],[2578,2580,2579],[2576,2580,2578],[2580,2582,2581],[2580,2584,2582],[2582,2584,2583],[2572,2585,2584],[2585,2594,2595],[2585,2587,2586],[2587,2595,2588],[2585,2595,2587],[2589,2590,2592],[2591,2594,2592],[2589,2592,2594],[2585,2589,2594],[2593,2597,2594],[2595,2597,2596],[2594,2597,2595],[2598,2600,2599],[2598,2602,2600],[2598,2605,2602],[2600,2602,2601],[2602,2605,2610],[2598,2604,2603],[2598,2603,2605],[2603,2606,2605],[2607,2609,2610],[2602,2609,2608],[2602,2610,2609],[2605,2611,2610],[2610,2611,2658],[2611,2612,2614],[2613,2617,2614],[2611,2614,2617],[2615,2617,2616],[2615,2618,2617],[2611,2617,2623],[2615,2619,2618],[2617,2618,2623],[2618,2621,2620],[2618,2620,2623],[2620,2622,2623],[2611,2623,2663],[2624,2628,2625],[2624,2626,2628],[2624,2627,2626],[2628,2630,2629],[2628,2632,2630],[2626,2632,2628],[2630,2632,2631],[2626,2636,2632],[2632,2634,2633],[2632,2636,2634],[2634,2636,2635],[2626,2643,2636],[2610,2658,2637],[2637,2639,2638],[2639,2641,2640],[2637,2641,2639],[2641,2647,2642],[2637,2649,2641],[2637,2658,2649],[2643,2644,2646],[2645,2652,2646],[2643,2646,2652],[2647,2649,2648],[2641,2649,2647],[2650,2652,2651],[2650,2653,2652],[2643,2652,2662],[2650,2654,2653],[2652,2653,2662],[2649,2656,2655],[2649,2658,2656],[2656,2658,2657],[2653,2660,2659],[2653,2659,2662],[2659,2661,2662],[2636,2643,2688],[2636,2688,2676],[2643,2693,2688],[2643,2662,2693],[2611,2663,2658],[2658,2663,2669],[2663,2664,2666],[2665,2668,2666],[2663,2666,2668],[2663,2668,2669],[2667,2675,2668],[2668,2673,2669],[2669,2671,2670],[2671,2673,2672],[2669,2673,2671],[2673,2675,2674],[2668,2675,2673],[2528,2572,3021],[2554,3381,2589],[2572,2573,3364],[2573,2574,3365],[2574,2575,3366],[2575,2576,3367],[2576,2577,3368],[2577,2578,3369],[2578,2579,3370],[2579,2580,3371],[2580,2581,3372],[2581,2582,3373],[2582,2583,3374],[2583,2584,3375],[2584,2585,3376],[2585,2586,3377],[2586,2587,3378],[2587,2588,3379],[2588,2595,3380],[2590,3384,2592],[2589,3382,2590],[2591,2592,3383],[2593,3389,2597],[2593,2594,3385],[2591,3386,2594],[2595,2596,3387],[2596,2597,3388],[2600,2601,3392],[2598,2599,3390],[2599,2600,3391],[2601,2602,3393],[2602,2608,3394],[2603,3398,2606],[2603,2604,3395],[2598,3396,2604],[2605,2606,3397],[2607,2610,3399],[2608,2609,3400],[2607,3401,2609],[2610,2637,3402],[2605,3403,2611],[2611,3404,2612],[2612,3406,2614],[2613,3409,2617],[2613,2614,3405],[2615,2616,3407],[2616,2617,3408],[2618,2619,3410],[2615,3411,2619],[2620,2621,3412],[2618,3413,2621],[2622,3415,2623],[2620,3414,2622],[2624,2625,3416],[2625,2628,3417],[2626,2627,3418],[2624,3419,2627],[2630,2631,3422],[2628,2629,3420],[2629,2630,3421],[2631,2632,3423],[2632,2633,3424],[2633,2634,3425],[2634,2635,3426],[2635,2636,3427],[2626,3435,2643],[2637,2638,3429],[2638,2639,3430],[2639,2640,3431],[2640,2641,3432],[2641,2642,3433],[2642,2647,3434],[2643,3436,2644],[2645,2646,3437],[2644,3438,2646],[2645,3444,2652],[2647,2648,3439],[2648,2649,3440],[2649,2655,3441],[2650,2651,3442],[2651,2652,3443],[2653,2654,3445],[2650,3446,2654],[2655,2656,3447],[2656,2657,3448],[2657,2658,3449],[2659,2660,3451],[2653,3452,2660],[2661,3454,2662],[2659,3453,2661],[2658,2669,3450],[2636,2676,3428],[2662,3485,2693],[2623,3455,2663],[2664,3458,2666],[2663,3456,2664],[2665,2666,3457],[2667,2668,3459],[2665,3460,2668],[2669,2670,3461],[2670,2671,3462],[2671,2672,3463],[2672,2673,3464],[2673,2674,3465],[2674,2675,3466],[2667,3467,2675],[2676,2678,2677],[2678,2680,2679],[2676,2680,2678],[2680,2682,2681],[2676,2684,2680],[2676,2688,2684],[2682,2684,2683],[2680,2684,2682],[2684,2686,2685],[2684,2688,2686],[2686,2688,2687],[2688,2693,2689],[2689,2698,2699],[2689,2691,2690],[2691,2699,2692],[2689,2699,2691],[2693,2694,2696],[2695,2698,2696],[2693,2696,2698],[2689,2693,2698],[2697,2701,2698],[2699,2701,2700],[2698,2701,2699],[2702,2704,2703],[2702,2706,2704],[2702,2709,2706],[2704,2706,2705],[2706,2709,2714],[2702,2708,2707],[2702,2707,2709],[2707,2710,2709],[2709,2721,2714],[2711,2713,2714],[2706,2713,2712],[2706,2714,2713],[2714,2721,2746],[2714,2746,2715],[2715,2717,2716],[2717,2719,2718],[2715,2719,2717],[2719,2740,2720],[2715,2742,2719],[2715,2746,2742],[2721,2722,2724],[2723,2727,2724],[2721,2724,2727],[2725,2727,2726],[2725,2728,2727],[2721,2727,2733],[2725,2729,2728],[2728,2731,2730],[2728,2730,2733],[2727,2728,2733],[2730,2732,2733],[2721,2733,2735],[2721,2735,2746],[2734,2737,2735],[2736,2739,2737],[2735,2737,2739],[2735,2739,2747],[2738,2753,2739],[2740,2742,2741],[2719,2742,2740],[2742,2744,2743],[2742,2746,2744],[2744,2746,2745],[2735,2747,2746],[2739,2751,2747],[2747,2749,2748],[2749,2751,2750],[2747,2751,2749],[2751,2753,2752],[2739,2753,2751],[2676,2677,3468],[2677,2678,3469],[2678,2679,3470],[2679,2680,3471],[2680,2681,3472],[2681,2682,3473],[2682,2683,3474],[2683,2684,3475],[2684,2685,3476],[2685,2686,3477],[2686,2687,3478],[2687,2688,3479],[2688,2689,3480],[2689,2690,3481],[2690,2691,3482],[2691,2692,3483],[2692,2699,3484],[2694,3488,2696],[2693,3486,2694],[2695,2696,3487],[2697,2698,3489],[2695,3490,2698],[2699,2700,3491],[2700,2701,3492],[2697,3493,2701],[2702,2703,3494],[2703,2704,3495],[2704,2705,3496],[2705,2706,3497],[2706,2712,3498],[2707,3502,2710],[2707,2708,3499],[2702,3500,2708],[2709,2710,3501],[2711,2714,3503],[2712,2713,3504],[2711,3505,2713],[2714,2715,3506],[2715,2716,3507],[2716,2717,3508],[2717,2718,3509],[2718,2719,3510],[2719,2720,3511],[2720,2740,3512],[2709,3513,2721],[2721,3514,2722],[2722,3516,2724],[2723,2724,3515],[2723,3519,2727],[2725,2726,3517],[2726,2727,3518],[2728,2729,3520],[2725,3521,2729],[2730,2731,3522],[2728,3523,2731],[2732,3525,2733],[2730,3524,2732],[2733,3527,2735],[2734,3529,2737],[2734,2735,3526],[2736,2737,3528],[2738,2739,3530],[2736,3531,2739],[2740,2741,3532],[2741,2742,3533],[2742,2743,3534],[2743,2744,3535],[2744,2745,3536],[2745,2746,3537],[2746,2747,3538],[2747,2748,3539],[2748,2749,3540],[2749,2750,3541],[2750,2751,3542],[2751,2752,3543],[2752,2753,3544],[2738,3545,2753],[2754,2756,2755],[2755,2758,2757],[2755,2759,2758],[2755,2756,2759],[2758,2759,2760],[2754,2755,3546],[2755,2757,3547],[2754,3548,2756],[2757,2758,3549],[2758,2760,3550],[2759,3552,2760],[2572,3364,3021],[2554,3047,3381],[2573,3365,3364],[2574,3366,3365],[2575,3367,3366],[2576,3368,3367],[2577,3369,3368],[2578,3370,3369],[2579,3371,3370],[2580,3372,3371],[2581,3373,3372],[2582,3374,3373],[2583,3375,3374],[2584,3376,3375],[2585,3377,3376],[2595,3387,3380],[2586,3378,3377],[2587,3379,3378],[2588,3380,3379],[2590,3382,3384],[2589,3381,3382],[2591,3383,3386],[2592,3384,3383],[2593,3385,3389],[2594,3386,3385],[2596,3388,3387],[2597,3389,3388],[2598,3390,3396],[2599,3391,3390],[2600,3392,3391],[2601,3393,3392],[2602,3394,3393],[2603,3395,3398],[2604,3396,3395],[2606,3398,3397],[2607,3399,3401],[2610,3402,3399],[2608,3400,3394],[2609,3401,3400],[2605,3397,3403],[2611,3403,3404],[2612,3404,3406],[2613,3405,3409],[2614,3406,3405],[2615,3407,3411],[2616,3408,3407],[2617,3409,3408],[2618,3410,3413],[2619,3411,3410],[2621,3413,3412],[2622,3414,3415],[2620,3412,3414],[2623,3415,3455],[2624,3416,3419],[2625,3417,3416],[2627,3419,3418],[2628,3420,3417],[2629,3421,3420],[2630,3422,3421],[2631,3423,3422],[2632,3424,3423],[2633,3425,3424],[2634,3426,3425],[2635,3427,3426],[2636,3428,3427],[2626,3418,3435],[2637,3429,3402],[2638,3430,3429],[2639,3431,3430],[2640,3432,3431],[2641,3433,3432],[2642,3434,3433],[2643,3435,3436],[2644,3436,3438],[2645,3437,3444],[2646,3438,3437],[2647,3439,3434],[2648,3440,3439],[2649,3441,3440],[2650,3442,3446],[2651,3443,3442],[2652,3444,3443],[2653,3445,3452],[2654,3446,3445],[2655,3447,3441],[2656,3448,3447],[2657,3449,3448],[2658,3450,3449],[2660,3452,3451],[2661,3453,3454],[2659,3451,3453],[2676,3468,3428],[2662,3454,3485],[2669,3461,3450],[2664,3456,3458],[2663,3455,3456],[2665,3457,3460],[2666,3458,3457],[2667,3459,3467],[2668,3460,3459],[2673,3465,3464],[2670,3462,3461],[2671,3463,3462],[2672,3464,3463],[2674,3466,3465],[2675,3467,3466],[2677,3469,3468],[2678,3470,3469],[2679,3471,3470],[2680,3472,3471],[2681,3473,3472],[2682,3474,3473],[2683,3475,3474],[2684,3476,3475],[2685,3477,3476],[2686,3478,3477],[2687,3479,3478],[2688,3480,3479],[2689,3481,3480],[2690,3482,3481],[2691,3483,3482],[2692,3484,3483],[2699,3491,3484],[2694,3486,3488],[2693,3485,3486],[2695,3487,3490],[2696,3488,3487],[2697,3489,3493],[2698,3490,3489],[2700,3492,3491],[2701,3493,3492],[2702,3494,3500],[2703,3495,3494],[2704,3496,3495],[2705,3497,3496],[2706,3498,3497],[2707,3499,3502],[2708,3500,3499],[2710,3502,3501],[2709,3501,3513],[2711,3503,3505],[2714,3506,3503],[2712,3504,3498],[2713,3505,3504],[2715,3507,3506],[2716,3508,3507],[2717,3509,3508],[2718,3510,3509],[2719,3511,3510],[2720,3512,3511],[2721,3513,3514],[2722,3514,3516],[2723,3515,3519],[2724,3516,3515],[2726,3518,3517],[2727,3519,3518],[2725,3517,3521],[2728,3520,3523],[2729,3521,3520],[2731,3523,3522],[2732,3524,3525],[2730,3522,3524],[2733,3525,3527],[2734,3526,3529],[2735,3527,3526],[2736,3528,3531],[2737,3529,3528],[2738,3530,3545],[2739,3531,3530],[2740,3532,3512],[2741,3533,3532],[2742,3534,3533],[2743,3535,3534],[2744,3536,3535],[2745,3537,3536],[2746,3538,3537],[2747,3539,3538],[2748,3540,3539],[2749,3541,3540],[2750,3542,3541],[2751,3543,3542],[2752,3544,3543],[2753,3545,3544],[2754,3546,3548],[2755,3547,3546],[2757,3549,3547],[2758,3550,3549],[2759,3551,3552],[2760,3552,3550],[2756,2761,2759],[2756,3553,2761],[2759,2761,3551],[2762,2768,2766],[2762,2766,2763],[2764,2766,2787],[2764,2787,2765],[2764,2767,2766],[2766,2773,2786],[2768,2769,2771],[2762,2770,2768],[2766,2768,2773],[2768,2771,2773],[2771,2772,2773],[2773,2774,2775],[2773,2775,2777],[2775,2776,2777],[2773,2777,2781],[2777,2778,2779],[2777,2779,2781],[2779,2780,2781],[2781,2782,2805],[2783,2787,2786],[2783,2786,2784],[2785,2786,2789],[2783,2788,2787],[2766,2786,2787],[2786,2791,2789],[2789,2791,2790],[2786,2795,2791],[2791,2793,2792],[2773,2803,2786],[2773,2811,2803],[2791,2795,2793],[2793,2795,2794],[2786,2803,2795],[2795,2797,2796],[2795,2799,2797],[2797,2799,2798],[2795,2803,2799],[2799,2801,2800],[2799,2803,2801],[2801,2803,2802],[2803,2827,2804],[2803,2811,2839],[2773,2781,2811],[2781,2805,2807],[2805,2806,2807],[2781,2807,2811],[2807,2808,2809],[2807,2809,2811],[2809,2810,2811],[2811,2812,2813],[2811,2813,2815],[2813,2814,2815],[2811,2815,2819],[2815,2816,2817],[2815,2817,2819],[2811,2819,2839],[2817,2818,2819],[2819,2820,2821],[2819,2821,2823],[2821,2822,2823],[2819,2823,2839],[2823,2824,2825],[2823,2825,2839],[2825,2826,2839],[2803,2829,2827],[2827,2829,2828],[2803,2833,2829],[2829,2831,2830],[2829,2833,2831],[2831,2833,2832],[2803,2839,2833],[2833,2834,2835],[2833,2838,2834],[2834,2838,2836],[2833,2839,2838],[2837,2838,2841],[2839,2840,2841],[2838,2839,2841],[2763,2766,3555],[2762,2763,3554],[2764,3559,2767],[2765,2787,3557],[2764,2765,3556],[2766,2767,3558],[2768,2770,3560],[2768,3561,2769],[2762,3562,2770],[2769,3563,2771],[2771,3564,2772],[2772,3565,2773],[2773,3566,2774],[2774,3567,2775],[2775,3568,2776],[2776,3569,2777],[2777,3570,2778],[2778,3571,2779],[2779,3572,2780],[2780,3573,2781],[2781,3574,2782],[2783,3580,2788],[2783,2784,3575],[2784,2786,3576],[2785,3578,2786],[2787,2788,3579],[2785,2789,3577],[2789,2790,3581],[2790,2791,3582],[2791,2792,3583],[2792,2793,3584],[2793,2794,3585],[2794,2795,3586],[2795,2796,3587],[2796,2797,3588],[2797,2798,3589],[2798,2799,3590],[2799,2800,3591],[2800,2801,3592],[2801,2802,3593],[2802,2803,3594],[2803,2804,3595],[2782,3597,2805],[2805,3598,2806],[2806,3599,2807],[2807,3600,2808],[2808,3601,2809],[2809,3602,2810],[2810,3603,2811],[2811,3604,2812],[2812,3605,2813],[2813,3606,2814],[2814,3607,2815],[2815,3608,2816],[2816,3609,2817],[2817,3610,2818],[2819,3612,2820],[2818,3611,2819],[2820,3613,2821],[2821,3614,2822],[2822,3615,2823],[2823,3616,2824],[2824,3617,2825],[2825,3618,2826],[2804,2827,3596],[2827,2828,3619],[2828,2829,3620],[2829,2830,3621],[2830,2831,3622],[2831,2832,3623],[2832,2833,3624],[2833,2835,3625],[2834,3627,2835],[2834,2836,3626],[2836,2838,3628],[2837,3630,2838],[2826,3631,2839],[2839,3632,2840],[2837,2841,3629],[2840,3633,2841],[2756,3548,3553],[2761,3553,3551],[2766,3558,3555],[2763,3555,3554],[2764,3556,3559],[2765,3557,3556],[2767,3559,3558],[2768,3560,3561],[2769,3561,3563],[2762,3554,3562],[2770,3562,3560],[2771,3563,3564],[2772,3564,3565],[2773,3565,3566],[2774,3566,3567],[2775,3567,3568],[2776,3568,3569],[2777,3569,3570],[2778,3570,3571],[2779,3571,3572],[2780,3572,3573],[2781,3573,3574],[2782,3574,3597],[2783,3575,3580],[2784,3576,3575],[2786,3578,3576],[2785,3577,3578],[2787,3579,3557],[2788,3580,3579],[2789,3581,3577],[2790,3582,3581],[2791,3583,3582],[2792,3584,3583],[2793,3585,3584],[2794,3586,3585],[2795,3587,3586],[2796,3588,3587],[2797,3589,3588],[2798,3590,3589],[2799,3591,3590],[2800,3592,3591],[2801,3593,3592],[2802,3594,3593],[2803,3595,3594],[2804,3596,3595],[2805,3597,3598],[2806,3598,3599],[2807,3599,3600],[2808,3600,3601],[2809,3601,3602],[2810,3602,3603],[2811,3603,3604],[2812,3604,3605],[2813,3605,3606],[2814,3606,3607],[2815,3607,3608],[2816,3608,3609],[2817,3609,3610],[2818,3610,3611],[2819,3611,3612],[2822,3614,3615],[2820,3612,3613],[2821,3613,3614],[2823,3615,3616],[2825,3617,3618],[2824,3616,3617],[2827,3619,3596],[2828,3620,3619],[2829,3621,3620],[2830,3622,3621],[2831,3623,3622],[2832,3624,3623],[2833,3625,3624],[2834,3626,3627],[2835,3627,3625],[2836,3628,3626],[2838,3630,3628],[2837,3629,3630],[2840,3632,3633],[2839,3631,3632],[2841,3633,3629],[2826,3618,3631],[2842,2843,2844],[2842,2844,2846],[2842,2846,2849],[2844,2845,2846],[2846,2852,2849],[2842,2847,2848],[2842,2849,2847],[2847,2849,2850],[2851,2852,2854],[2846,2853,2854],[2846,2854,2852],[2849,2852,2922],[2849,2922,2989],[2849,2866,2855],[2855,2858,2856],[2857,2858,2859],[2855,2859,2858],[2859,2860,2861],[2859,2862,2860],[2855,2866,2859],[2860,2862,2863],[2859,2866,2862],[2862,2864,2865],[2862,2866,2864],[2864,2866,2867],[2849,2989,2866],[2866,2989,2983],[2869,2891,2870],[2868,2891,2869],[2868,2869,2871],[2873,2879,2872],[2873,2874,2875],[2873,2875,2877],[2875,2876,2877],[2878,2879,2868],[2868,2879,2873],[2868,2873,2877],[2868,2877,2892],[2892,2877,2887],[2877,2880,2881],[2877,2881,2883],[2881,2882,2883],[2877,2883,2887],[2883,2884,2885],[2883,2885,2887],[2885,2886,2887],[2887,2888,2894],[2889,2891,2890],[2891,2892,2890],[2868,2892,2891],[2890,2892,2893],[2892,2887,2908],[2887,2894,2896],[2894,2895,2896],[2887,2896,2900],[2896,2897,2898],[2896,2898,2900],[2898,2899,2900],[2887,2900,2908],[2900,2901,2902],[2900,2902,2904],[2902,2903,2904],[2900,2904,2908],[2904,2905,2906],[2904,2906,2908],[2892,2908,3065],[2906,2907,2908],[2908,3098,3065],[2868,2871,3106],[2878,2868,3116],[2869,2870,3107],[2869,3109,2871],[2879,3110,2872],[2873,2872,3111],[2873,3112,2874],[2874,3113,2875],[2875,3114,2876],[2876,3115,2877],[2877,3118,2880],[2878,3117,2879],[2880,3119,2881],[2881,3120,2882],[2882,3121,2883],[2883,3122,2884],[2884,3123,2885],[2885,3124,2886],[2886,3125,2887],[2887,3126,2888],[2892,3065,3130],[2889,3129,2891],[2889,2890,3127],[2890,2893,3128],[2870,2891,3108],[2893,2892,3131],[2888,3132,2894],[2894,3133,2895],[2895,3134,2896],[2896,3135,2897],[2897,3136,2898],[2898,3137,2899],[2899,3138,2900],[2900,3139,2901],[2901,3140,2902],[2902,3141,2903],[2903,3142,2904],[2904,3143,2905],[2905,3144,2906],[2906,3145,2907],[2907,3146,2908],[2908,3180,3098],[2909,2910,2911],[2909,2912,2910],[2910,2912,2913],[2909,2914,2915],[2909,2915,2917],[2909,2917,2912],[2915,2916,2917],[2912,2917,2921],[2917,2918,2919],[2917,2919,2921],[2919,2920,2921],[2912,2946,2928],[2912,2921,2948],[2912,2961,2946],[2922,2923,2924],[2922,2924,2926],[2924,2925,2926],[2922,2926,2935],[2926,2927,2933],[2926,2933,2935],[2922,2935,2943],[2928,2931,2929],[2930,2931,2932],[2928,2932,2931],[2933,2934,2935],[2932,2936,2937],[2932,2938,2936],[2928,2946,2932],[2936,2938,2939],[2932,2946,2938],[2935,2940,2941],[2935,2941,2943],[2941,2942,2943],[2938,2944,2945],[2938,2946,2944],[2944,2946,2947],[2922,2943,2989],[2912,2948,2961],[2948,2949,2950],[2950,2951,2952],[2948,2950,2952],[2948,2952,2956],[2952,2953,2954],[2948,2956,2960],[2954,2955,2956],[2952,2954,2956],[2956,2957,2958],[2956,2958,2960],[2958,2959,2960],[2948,2960,2961],[2946,2961,2965],[2961,2971,2970],[2961,2962,2963],[2963,2964,2971],[2961,2963,2971],[2965,2968,2966],[2967,2968,2970],[2965,2970,2968],[2961,2970,2965],[2969,2970,2973],[2971,2972,2973],[2970,2971,2973],[2974,2975,2976],[2974,2976,2978],[2974,2978,2981],[2976,2977,2978],[2978,3006,2981],[2974,2979,2980],[2974,2981,2979],[2979,2981,2982],[2983,2986,2984],[2983,2988,2986],[2985,2986,2988],[2988,2993,2995],[2983,2989,2988],[2987,2988,2995],[2988,2989,2993],[2989,2990,2991],[2991,2992,2993],[2989,2991,2993],[2993,2994,2995],[2981,3050,2996],[2996,2999,2997],[2998,2999,3002],[2996,3002,2999],[3000,3001,3002],[3000,3002,3003],[2996,3050,3002],[3000,3003,3004],[3002,3050,3003],[3005,3006,3008],[2978,3007,3008],[2978,3008,3006],[2981,3006,3022],[2981,3022,3058],[3009,3010,3013],[3009,3013,3011],[3009,3011,3012],[3013,3014,3015],[3013,3015,3017],[3011,3013,3017],[3015,3016,3017],[3011,3017,3021],[3017,3018,3019],[3017,3019,3021],[3019,3020,3021],[3022,3023,3024],[3024,3025,3026],[3022,3024,3026],[3022,3026,3034],[3026,3027,3032],[3022,3034,3043],[3022,3043,3058],[3028,3031,3029],[3030,3031,3037],[3028,3037,3031],[3032,3033,3034],[3026,3032,3034],[3035,3036,3037],[3035,3037,3038],[3028,3047,3037],[3035,3038,3039],[3037,3047,3038],[3034,3040,3041],[3034,3041,3043],[3041,3042,3043],[3038,3044,3045],[3038,3047,3044],[3044,3047,3046],[3003,3048,3049],[3003,3050,3048],[3048,3050,3051],[2981,3058,3050],[3050,3058,3052],[3052,3055,3053],[3054,3055,3057],[3052,3057,3055],[3052,3058,3057],[3056,3057,3064],[3057,3058,3062],[3058,3059,3060],[3060,3061,3062],[3058,3060,3062],[3062,3063,3064],[3057,3062,3064],[3065,3069,3066],[3069,3068,3067],[3065,3068,3069],[3065,3073,3068],[3068,3071,3070],[3068,3073,3071],[3071,3073,3072],[3065,3081,3073],[3073,3075,3074],[3073,3077,3075],[3075,3077,3076],[3073,3081,3077],[3077,3079,3078],[3077,3081,3079],[3079,3081,3080],[3065,3098,3081],[3081,3098,3090],[3081,3083,3082],[3081,3085,3083],[3083,3085,3084],[3081,3089,3085],[3085,3087,3086],[3085,3089,3087],[3087,3089,3088],[3081,3090,3089],[3091,3096,3090],[3091,3090,3092],[3089,3094,3093],[3094,3096,3095],[3089,3096,3094],[3089,3090,3096],[3091,3097,3096],[3100,3102,3099],[3098,3100,3090],[3098,3101,3102],[3098,3102,3100],[3100,3103,3090],[3100,3104,3103],[3105,3090,3103],[3065,3066,3147],[3069,3148,3066],[3069,3067,3151],[3067,3068,3149],[3068,3070,3150],[3070,3071,3152],[3071,3072,3153],[3072,3073,3154],[3073,3074,3155],[3074,3075,3156],[3075,3076,3157],[3076,3077,3158],[3077,3078,3159],[3078,3079,3160],[3079,3080,3161],[3080,3081,3162],[3081,3082,3163],[3082,3083,3164],[3083,3084,3165],[3084,3085,3166],[3085,3086,3167],[3086,3087,3168],[3087,3088,3169],[3088,3089,3170],[3091,3092,3173],[3090,3174,3092],[3089,3093,3171],[3093,3094,3175],[3095,3096,3177],[3094,3095,3176],[3096,3097,3178],[3091,3179,3097],[3098,3183,3101],[3100,3099,3182],[3101,3184,3102],[3102,3181,3099],[3104,3185,3103],[3105,3103,3187],[3100,3186,3104],[3105,3172,3090],[2871,3109,3106],[2868,3106,3116],[2869,3107,3109],[2870,3108,3107],[2872,3110,3111],[2873,3111,3112],[2874,3112,3113],[2875,3113,3114],[2876,3114,3115],[2877,3115,3118],[2878,3116,3117],[2879,3117,3110],[2880,3118,3119],[2881,3119,3120],[2882,3120,3121],[2883,3121,3122],[2884,3122,3123],[2885,3123,3124],[2886,3124,3125],[2887,3125,3126],[2889,3127,3129],[2890,3128,3127],[2893,3131,3128],[2891,3129,3108],[2892,3130,3131],[2888,3126,3132],[2894,3132,3133],[2895,3133,3134],[2896,3134,3135],[2897,3135,3136],[2898,3136,3137],[2899,3137,3138],[2900,3138,3139],[2901,3139,3140],[2902,3140,3141],[2903,3141,3142],[2904,3142,3143],[2905,3143,3144],[2906,3144,3145],[2907,3145,3146],[3065,3147,3130],[2908,3146,3180],[3107,3108,3129],[3106,3107,3129],[3106,3109,3107],[3111,3110,3117],[3111,3113,3112],[3111,3115,3113],[3113,3115,3114],[3116,3106,3117],[3106,3111,3117],[3106,3115,3111],[3106,3130,3115],[3130,3125,3115],[3115,3119,3118],[3115,3121,3119],[3119,3121,3120],[3115,3125,3121],[3121,3123,3122],[3121,3125,3123],[3123,3125,3124],[3125,3132,3126],[3127,3128,3129],[3129,3128,3130],[3106,3129,3130],[3128,3131,3130],[3130,3146,3125],[3125,3134,3132],[3132,3134,3133],[3125,3138,3134],[3134,3136,3135],[3134,3138,3136],[3136,3138,3137],[3125,3146,3138],[3138,3140,3139],[3138,3142,3140],[3140,3142,3141],[3138,3146,3142],[3142,3144,3143],[3142,3146,3144],[3130,3147,3146],[3144,3146,3145],[3146,3147,3180],[3066,3148,3147],[3067,3149,3151],[3068,3150,3149],[3069,3151,3148],[3070,3152,3150],[3071,3153,3152],[3072,3154,3153],[3073,3155,3154],[3074,3156,3155],[3075,3157,3156],[3076,3158,3157],[3077,3159,3158],[3078,3160,3159],[3079,3161,3160],[3080,3162,3161],[3081,3163,3162],[3082,3164,3163],[3083,3165,3164],[3084,3166,3165],[3085,3167,3166],[3086,3168,3167],[3087,3169,3168],[3088,3170,3169],[3089,3171,3170],[3090,3172,3174],[3092,3174,3173],[3093,3175,3171],[3094,3176,3175],[3096,3178,3177],[3095,3177,3176],[3097,3179,3178],[3091,3173,3179],[3098,3180,3183],[3099,3181,3182],[3100,3182,3186],[3101,3183,3184],[3102,3184,3181],[3103,3185,3187],[3104,3186,3185],[3105,3187,3172],[3147,3148,3151],[3151,3149,3150],[3147,3151,3150],[3147,3150,3155],[3150,3152,3153],[3150,3153,3155],[3153,3154,3155],[3147,3155,3163],[3155,3156,3157],[3155,3157,3159],[3157,3158,3159],[3155,3159,3163],[3159,3160,3161],[3159,3161,3163],[3161,3162,3163],[3147,3163,3180],[3163,3172,3180],[3163,3164,3165],[3163,3165,3167],[3165,3166,3167],[3163,3167,3171],[3167,3168,3169],[3167,3169,3171],[3169,3170,3171],[3163,3171,3172],[3173,3172,3178],[3173,3174,3172],[3171,3175,3176],[3176,3177,3178],[3171,3176,3178],[3171,3178,3172],[3173,3178,3179],[3182,3181,3184],[3180,3172,3182],[3180,3184,3183],[3180,3182,3184],[3182,3172,3185],[3182,3185,3186],[3187,3185,3172],[1099,3190,3188],[3188,3190,3189],[1099,3192,3190],[1097,3217,3192],[3190,3192,3191],[3192,3216,3193],[3197,3198,3202],[3198,3199,3202],[3199,3200,3202],[3200,3201,3202],[3201,3208,3202],[3208,3207,3202],[3209,3202,3207],[3209,3210,3202],[3214,3202,3215],[3204,3206,3202],[3205,3202,3206],[3215,3202,3205],[3210,3212,3202],[3211,3202,3212],[3203,3202,3211],[3203,3204,3202],[3196,3237,3195],[3213,3195,3237],[3213,3237,3214],[3214,3263,3202],[3214,3237,3270],[3214,3270,3263],[3246,3247,3270],[3188,3189,3276],[3189,3190,3277],[3190,3191,3278],[3191,3192,3279],[3192,3193,3280],[3213,3283,3195],[3194,3196,3282],[3196,3195,3284],[3197,3202,3285],[3197,3286,3198],[3198,3287,3199],[3199,3288,3200],[3200,3289,3201],[3201,3296,3208],[3202,3248,3290],[3203,3292,3204],[3204,3294,3206],[3205,3206,3293],[3215,3205,3303],[3208,3295,3207],[3209,3207,3297],[3209,3298,3210],[3210,3300,3212],[3211,3212,3299],[3203,3211,3291],[3213,3214,3301],[3214,3215,3302],[3270,3247,3358],[3192,3217,3216],[1106,3234,3217],[3218,3241,3219],[3194,3238,3196],[3194,3220,3239],[3219,3236,3220],[3219,3241,3242],[3219,3242,3236],[3217,3234,3218],[3218,3240,3241],[3218,3234,3240],[3240,3234,3221],[1106,3224,3234],[3223,2153,2154],[3223,3222,3224],[3223,3224,2153],[3226,3229,3224],[3226,3224,3225],[3229,3234,3224],[3230,3234,3231],[3229,3231,3234],[3228,3231,3229],[3221,3234,3232],[3232,3234,3235],[3221,3232,3233],[3226,3227,3229],[3194,3239,3238],[3196,3238,3237],[3220,3236,3239],[3237,3243,3270],[3243,3244,3270],[3244,3245,3246],[3244,3246,3270],[3193,3216,3281],[3216,3217,3304],[3217,3218,3305],[3218,3219,3306],[3219,3220,3307],[3194,3308,3220],[3223,2154,3311],[3223,3310,3222],[3224,3313,3225],[3226,3315,3227],[3226,3225,3314],[3222,3312,3224],[3228,3229,3316],[3230,3231,3318],[3228,3319,3231],[3232,3321,3233],[3234,3323,3235],[3232,3235,3320],[3221,3233,3309],[3230,3322,3234],[3227,3317,3229],[3242,3324,3236],[3239,3326,3238],[3236,3327,3239],[3238,3325,3237],[3240,3329,3241],[3241,3330,3242],[3240,3221,3328],[3237,3331,3243],[3244,3333,3245],[3243,3332,3244],[3245,3334,3246],[3246,3335,3247],[3248,3251,3249],[3249,3251,3250],[3202,3255,3248],[3202,3263,3255],[3248,3255,3251],[3251,3253,3252],[3251,3255,3253],[3253,3255,3254],[3255,3257,3256],[3255,3259,3257],[3257,3259,3258],[3255,3263,3259],[3259,3261,3260],[3259,3263,3261],[3261,3263,3262],[3263,3265,3264],[3263,3273,3265],[3263,3270,3266],[3275,3266,3267],[3270,3269,3266],[3270,3271,3269],[3269,3268,3266],[3263,3266,3273],[3275,3274,3273],[3265,3273,3272],[3275,3273,3266],[3248,3249,3336],[3249,3250,3337],[3250,3251,3338],[3251,3252,3339],[3252,3253,3340],[3253,3254,3341],[3254,3255,3342],[3255,3256,3343],[3256,3257,3344],[3257,3258,3345],[3258,3259,3346],[3259,3260,3347],[3260,3261,3348],[3261,3262,3349],[3262,3263,3350],[3263,3264,3351],[3264,3265,3352],[3265,3272,3353],[3275,3267,3363],[3267,3266,3355],[3271,3357,3269],[3269,3356,3268],[3270,3359,3271],[3268,3354,3266],[3274,3361,3273],[3272,3273,3360],[3275,3362,3274],[3189,3277,3276],[3277,3190,3278],[3278,3191,3279],[3192,3280,3279],[3193,3281,3280],[3213,3301,3283],[3196,3284,3282],[3195,3283,3284],[3197,3285,3286],[3198,3286,3287],[3199,3287,3288],[3200,3288,3289],[3201,3289,3296],[3202,3290,3285],[3248,3336,3290],[3203,3291,3292],[3204,3292,3294],[3206,3294,3293],[3205,3293,3303],[3208,3296,3295],[3207,3295,3297],[3209,3297,3298],[3210,3298,3300],[3211,3299,3291],[3212,3300,3299],[3214,3302,3301],[3215,3303,3302],[3247,3335,3358],[1143,3276,3278],[3276,3277,3278],[1143,3278,3280],[1141,3280,3305],[3278,3279,3280],[3280,3281,3304],[3285,3290,3286],[3286,3290,3287],[3287,3290,3288],[3288,3290,3289],[3289,3290,3296],[3296,3290,3295],[3297,3295,3290],[3297,3290,3298],[3302,3303,3290],[3292,3290,3294],[3293,3294,3290],[3303,3293,3290],[3298,3290,3300],[3299,3300,3290],[3291,3299,3290],[3291,3290,3292],[3284,3283,3325],[3301,3325,3283],[3301,3302,3325],[3302,3290,3351],[3302,3358,3325],[3302,3351,3358],[3334,3358,3335],[3216,3304,3281],[3217,3305,3304],[3218,3306,3305],[3219,3307,3306],[3220,3308,3307],[3194,3282,3308],[3221,3309,3328],[2154,2209,3311],[3223,3311,3310],[3222,3310,3312],[3224,3312,3313],[3226,3314,3315],[3225,3313,3314],[3229,3317,3316],[3230,3318,3322],[3231,3319,3318],[3228,3316,3319],[3232,3320,3321],[3234,3322,3323],[3235,3323,3320],[3233,3321,3309],[3227,3315,3317],[3236,3324,3327],[3239,3327,3326],[3238,3326,3325],[3241,3329,3330],[3240,3328,3329],[3242,3330,3324],[3237,3325,3331],[3244,3332,3333],[3243,3331,3332],[3245,3333,3334],[3246,3334,3335],[3280,3304,3305],[1150,3305,3322],[3306,3307,3329],[3282,3284,3326],[3282,3327,3308],[3307,3308,3324],[3307,3330,3329],[3307,3324,3330],[3305,3306,3322],[3306,3329,3328],[3306,3328,3322],[3328,3309,3322],[1150,3322,3312],[3311,2209,2208],[3311,3312,3310],[3311,2208,3312],[3314,3312,3317],[3314,3313,3312],[3317,3312,3322],[3318,3319,3322],[3317,3322,3319],[3316,3317,3319],[3309,3320,3322],[3320,3323,3322],[3309,3321,3320],[3314,3317,3315],[3282,3326,3327],[3284,3325,3326],[3308,3327,3324],[3325,3358,3331],[3331,3358,3332],[3332,3334,3333],[3332,3358,3334],[3249,3337,3336],[3250,3338,3337],[3251,3339,3338],[3252,3340,3339],[3253,3341,3340],[3254,3342,3341],[3255,3343,3342],[3256,3344,3343],[3257,3345,3344],[3258,3346,3345],[3259,3347,3346],[3260,3348,3347],[3261,3349,3348],[3262,3350,3349],[3263,3351,3350],[3264,3352,3351],[3265,3353,3352],[3266,3354,3355],[3363,3267,3355],[3269,3357,3356],[3270,3358,3359],[3271,3359,3357],[3268,3356,3354],[3274,3362,3361],[3272,3360,3353],[3273,3361,3360],[3275,3363,3362],[3336,3337,3339],[3337,3338,3339],[3290,3336,3343],[3290,3343,3351],[3336,3339,3343],[3339,3340,3341],[3339,3341,3343],[3341,3342,3343],[3343,3344,3345],[3343,3345,3347],[3345,3346,3347],[3343,3347,3351],[3347,3348,3349],[3347,3349,3351],[3349,3350,3351],[3351,3352,3353],[3351,3353,3361],[3351,3354,3358],[3363,3355,3354],[3358,3354,3357],[3358,3357,3359],[3357,3354,3356],[3351,3361,3354],[3363,3361,3362],[3353,3360,3361],[3363,3354,3361],[3011,3021,3364],[3011,3364,3028],[3028,3364,3377],[3028,3381,3047],[3028,3377,3381],[3364,3365,3366],[3366,3367,3368],[3364,3366,3368],[3364,3368,3372],[3368,3369,3370],[3364,3372,3376],[3370,3371,3372],[3368,3370,3372],[3372,3373,3374],[3372,3374,3376],[3374,3375,3376],[3364,3376,3377],[3377,3387,3386],[3377,3378,3379],[3379,3380,3387],[3377,3379,3387],[3381,3384,3382],[3383,3384,3386],[3381,3386,3384],[3377,3386,3381],[3385,3386,3389],[3387,3388,3389],[3386,3387,3389],[3390,3391,3392],[3390,3392,3394],[3390,3394,3397],[3392,3393,3394],[3394,3402,3397],[3390,3395,3396],[3390,3397,3395],[3395,3397,3398],[3399,3402,3401],[3394,3400,3401],[3394,3401,3402],[3397,3402,3403],[3402,3450,3403],[3403,3406,3404],[3405,3406,3409],[3403,3409,3406],[3407,3408,3409],[3407,3409,3410],[3403,3415,3409],[3407,3410,3411],[3409,3415,3410],[3410,3412,3413],[3410,3415,3412],[3412,3415,3414],[3403,3455,3415],[3416,3417,3420],[3416,3420,3418],[3416,3418,3419],[3420,3421,3422],[3420,3422,3424],[3418,3420,3424],[3422,3423,3424],[3418,3424,3428],[3424,3425,3426],[3424,3426,3428],[3426,3427,3428],[3418,3428,3435],[3402,3429,3450],[3429,3430,3431],[3431,3432,3433],[3429,3431,3433],[3433,3434,3439],[3429,3433,3441],[3429,3441,3450],[3435,3438,3436],[3437,3438,3444],[3435,3444,3438],[3439,3440,3441],[3433,3439,3441],[3442,3443,3444],[3442,3444,3445],[3435,3454,3444],[3442,3445,3446],[3444,3454,3445],[3441,3447,3448],[3441,3448,3450],[3448,3449,3450],[3445,3451,3452],[3445,3454,3451],[3451,3454,3453],[3428,3480,3435],[3428,3468,3480],[3435,3480,3485],[3435,3485,3454],[3403,3450,3455],[3450,3461,3455],[3455,3458,3456],[3457,3458,3460],[3455,3460,3458],[3455,3461,3460],[3459,3460,3467],[3460,3461,3465],[3461,3462,3463],[3463,3464,3465],[3461,3463,3465],[3465,3466,3467],[3460,3465,3467],[3468,3469,3470],[3470,3471,3472],[3468,3470,3472],[3472,3473,3474],[3468,3472,3476],[3468,3476,3480],[3474,3475,3476],[3472,3474,3476],[3476,3477,3478],[3476,3478,3480],[3478,3479,3480],[3480,3481,3485],[3481,3491,3490],[3481,3482,3483],[3483,3484,3491],[3481,3483,3491],[3485,3488,3486],[3487,3488,3490],[3485,3490,3488],[3481,3490,3485],[3489,3490,3493],[3491,3492,3493],[3490,3491,3493],[3494,3495,3496],[3494,3496,3498],[3494,3498,3501],[3496,3497,3498],[3498,3506,3501],[3494,3499,3500],[3494,3501,3499],[3499,3501,3502],[3501,3506,3513],[3503,3506,3505],[3498,3504,3505],[3498,3505,3506],[3506,3538,3513],[3506,3507,3538],[3507,3508,3509],[3509,3510,3511],[3507,3509,3511],[3511,3512,3532],[3507,3511,3534],[3507,3534,3538],[3513,3516,3514],[3515,3516,3519],[3513,3519,3516],[3517,3518,3519],[3517,3519,3520],[3513,3525,3519],[3517,3520,3521],[3520,3522,3523],[3520,3525,3522],[3519,3525,3520],[3522,3525,3524],[3513,3527,3525],[3513,3538,3527],[3526,3527,3529],[3528,3529,3531],[3527,3531,3529],[3527,3539,3531],[3530,3531,3545],[3532,3533,3534],[3511,3532,3534],[3534,3535,3536],[3534,3536,3538],[3536,3537,3538],[3527,3538,3539],[3531,3539,3543],[3539,3540,3541],[3541,3542,3543],[3539,3541,3543],[3543,3544,3545],[3531,3543,3545],[3546,3547,3548],[3547,3549,3550],[3547,3550,3551],[3547,3551,3548],[3550,3552,3551],[3548,3551,3553],[3554,3558,3560],[3554,3555,3558],[3556,3579,3558],[3556,3557,3579],[3556,3558,3559],[3558,3578,3565],[3560,3563,3561],[3554,3560,3562],[3558,3565,3560],[3560,3565,3563],[3563,3565,3564],[3565,3567,3566],[3565,3569,3567],[3567,3569,3568],[3565,3573,3569],[3569,3571,3570],[3569,3573,3571],[3571,3573,3572],[3573,3597,3574],[3575,3578,3579],[3575,3576,3578],[3577,3581,3578],[3575,3579,3580],[3558,3579,3578],[3578,3581,3583],[3581,3582,3583],[3578,3583,3587],[3583,3584,3585],[3565,3578,3595],[3565,3595,3603],[3583,3585,3587],[3585,3586,3587],[3578,3587,3595],[3587,3588,3589],[3587,3589,3591],[3589,3590,3591],[3587,3591,3595],[3591,3592,3593],[3591,3593,3595],[3593,3594,3595],[3595,3596,3619],[3595,3631,3603],[3565,3603,3573],[3573,3599,3597],[3597,3599,3598],[3573,3603,3599],[3599,3601,3600],[3599,3603,3601],[3601,3603,3602],[3603,3605,3604],[3603,3607,3605],[3605,3607,3606],[3603,3611,3607],[3607,3609,3608],[3607,3611,3609],[3603,3631,3611],[3609,3611,3610],[3611,3613,3612],[3611,3615,3613],[3613,3615,3614],[3611,3631,3615],[3615,3617,3616],[3615,3631,3617],[3617,3631,3618],[3595,3619,3621],[3619,3620,3621],[3595,3621,3625],[3621,3622,3623],[3621,3623,3625],[3623,3624,3625],[3595,3625,3631],[3625,3627,3626],[3625,3626,3630],[3626,3628,3630],[3625,3630,3631],[3629,3633,3630],[3631,3633,3632],[3630,3633,3631],[3634,3636,3635],[3634,3638,3636],[3636,3638,3637],[3634,3642,3638],[3638,3640,3639],[3638,3642,3640],[3634,3646,3642],[1578,3647,3634],[1578,1751,3647],[3634,3647,3646],[3640,3642,3641],[3642,3644,3643],[3644,3646,3645],[3642,3646,3644],[3647,3649,3648],[3647,3722,3649],[3650,3653,3651],[3652,3658,3653],[3651,3653,3658],[3651,3656,3654],[3654,3656,3655],[3651,3654,3657],[3651,3658,3656],[3656,3658,3662],[3656,3660,3659],[3656,3662,3660],[3660,3662,3661],[3658,3663,3771],[3663,3665,3664],[3663,3664,3756],[3658,3666,3662],[3658,3771,3679],[3658,3679,3666],[1582,3634,2199],[3634,3635,4084],[3635,3636,4085],[3636,3637,4086],[3637,3638,4087],[3638,3639,4088],[3639,3640,4089],[3640,3641,4090],[3641,3642,4091],[3642,3643,4092],[3643,3644,4093],[3644,3645,4094],[3645,3646,4095],[3646,3647,4096],[3647,3648,4097],[3648,3649,4098],[3649,3721,4099],[3650,3651,4100],[3652,3653,4102],[3650,4103,3653],[3654,4107,3657],[3654,3655,4104],[3655,3656,4105],[3656,3659,4106],[3651,3657,4101],[3652,4108,3658],[3659,3660,4109],[3660,3661,4110],[3661,3662,4111],[3658,4113,3663],[3663,4115,3665],[3664,3665,4114],[3662,3666,4112],[3666,3668,3667],[3666,3670,3668],[3668,3670,3669],[3666,3674,3670],[3670,3672,3671],[3670,3674,3672],[3666,3678,3674],[3672,3674,3673],[3674,3676,3675],[3676,3678,3677],[3674,3678,3676],[3666,3679,3678],[3679,3681,3680],[3679,3792,3681],[3682,3684,3688],[3683,3690,3684],[3684,3690,3688],[3685,3688,3687],[3685,3687,3686],[3685,3689,3688],[3687,3688,3690],[3687,3690,3697],[3690,3691,3856],[3691,3693,3692],[3691,3692,3831],[3687,3695,3694],[3687,3697,3695],[3695,3697,3696],[3690,3698,3697],[3690,3711,3698],[3690,3856,3711],[3698,3700,3699],[3700,3702,3701],[3698,3702,3700],[3698,3706,3702],[3702,3704,3703],[3698,3710,3706],[3702,3706,3704],[3704,3706,3705],[3706,3708,3707],[3708,3710,3709],[3706,3710,3708],[3698,3711,3710],[3711,3713,3712],[3711,3864,3713],[3666,3667,4116],[3667,3668,4117],[3668,3669,4118],[3669,3670,4119],[3670,3671,4120],[3671,3672,4121],[3672,3673,4122],[3673,3674,4123],[3674,3675,4124],[3675,3676,4125],[3676,3677,4126],[3677,3678,4127],[3678,3679,4128],[3679,3680,4129],[3680,3681,4130],[3681,3795,4131],[3682,3688,4132],[3683,3684,4133],[3682,4134,3684],[3685,4139,3689],[3685,3686,4135],[3686,3687,4136],[3687,3694,4137],[3688,3689,4138],[3683,4140,3690],[3690,4141,3691],[3691,4143,3693],[3692,3693,4142],[3694,3695,4144],[3695,3696,4145],[3696,3697,4146],[3697,3698,4147],[3698,3699,4148],[3699,3700,4149],[3700,3701,4150],[3701,3702,4151],[3702,3703,4152],[3703,3704,4153],[3704,3705,4154],[3705,3706,4155],[3706,3707,4156],[3707,3708,4157],[3708,3709,4158],[3709,3710,4159],[3710,3711,4160],[3711,3712,4161],[3712,3713,4162],[3713,3867,4163],[2199,3634,4084],[3635,4085,4084],[3636,4086,4085],[3637,4087,4086],[3638,4088,4087],[3639,4089,4088],[3640,4090,4089],[3641,4091,4090],[3642,4092,4091],[3643,4093,4092],[3644,4094,4093],[3645,4095,4094],[3646,4096,4095],[3647,4097,4096],[3648,4098,4097],[3649,4099,4098],[3651,4101,4100],[3652,4102,4108],[3653,4103,4102],[3650,4100,4103],[3654,4104,4107],[3655,4105,4104],[3659,4109,4106],[3656,4106,4105],[3657,4107,4101],[3660,4110,4109],[3661,4111,4110],[3662,4112,4111],[3658,4108,4113],[3663,4113,4115],[3664,4114,4207],[3665,4115,4114],[3666,4116,4112],[3667,4117,4116],[3668,4118,4117],[3669,4119,4118],[3670,4120,4119],[3671,4121,4120],[3672,4122,4121],[3673,4123,4122],[3674,4124,4123],[3675,4125,4124],[3676,4126,4125],[3677,4127,4126],[3678,4128,4127],[3679,4129,4128],[3680,4130,4129],[3681,4131,4130],[3688,4138,4132],[3683,4133,4140],[3684,4134,4133],[3682,4132,4134],[3685,4135,4139],[3686,4136,4135],[3687,4137,4136],[3689,4139,4138],[3690,4140,4141],[3691,4141,4143],[3692,4142,4278],[3693,4143,4142],[3694,4144,4137],[3695,4145,4144],[3696,4146,4145],[3697,4147,4146],[3698,4148,4147],[3699,4149,4148],[3700,4150,4149],[3701,4151,4150],[3702,4152,4151],[3703,4153,4152],[3704,4154,4153],[3705,4155,4154],[3706,4156,4155],[3707,4157,4156],[3708,4158,4157],[3709,4159,4158],[3710,4160,4159],[3711,4161,4160],[3712,4162,4161],[3713,4163,4162],[1751,3714,3647],[3714,3716,3715],[3714,3715,3720],[3717,3720,3718],[3717,3722,3720],[3647,3714,3720],[3715,3719,3720],[3649,3722,3721],[3647,3720,3722],[3717,3723,3722],[3725,3729,3727],[3725,3727,3726],[3727,3732,3736],[3728,3731,3729],[3730,3732,3731],[3729,3731,3732],[3724,3729,3725],[3727,3729,3732],[3727,3734,3733],[3727,3736,3734],[3734,3736,3735],[3732,3750,3736],[3732,3737,3750],[3737,3739,3738],[3737,3738,3740],[3738,3741,3740],[3740,3743,3742],[3740,3742,3744],[3737,3740,3748],[3742,3745,3744],[3740,3744,3748],[3744,3747,3746],[3744,3746,3748],[3746,3749,3748],[3737,3748,3775],[3737,3779,3750],[3750,3752,3751],[3750,3754,3752],[3752,3754,3753],[3750,3764,3754],[3754,3758,3755],[3754,3764,3758],[3750,3768,3764],[3664,3757,3756],[3756,3761,3760],[3756,3760,3763],[3663,3756,3771],[3760,3762,3763],[3756,3763,3771],[3758,3764,3759],[3764,3766,3765],[3766,3768,3767],[3764,3768,3766],[3763,3770,3769],[3763,3769,3771],[3769,3772,3771],[3750,3779,3768],[3737,3775,3779],[3773,3784,3774],[3774,3784,3782],[3774,3779,3775],[3775,3777,3776],[3774,3775,3776],[3774,3776,3778],[3779,3781,3780],[3779,3782,3781],[3781,3782,3785],[3774,3782,3779],[3782,3784,3783],[3679,3771,3786],[1751,4164,3714],[3715,3716,4165],[3714,4166,3716],[3717,3718,4167],[3718,3720,4168],[3719,4170,3720],[3715,4169,3719],[3721,3722,4171],[3722,3723,4172],[3717,4173,3723],[3724,3725,4174],[3725,3726,4175],[3727,3733,4177],[3726,3727,4176],[3728,3729,4178],[3730,3731,4180],[3728,4181,3731],[3730,4182,3732],[3724,4179,3729],[3733,3734,4183],[3734,3735,4184],[3735,3736,4185],[3732,4187,3737],[3736,3750,4186],[3737,4189,3739],[3738,3739,4188],[3740,3741,4190],[3738,4191,3741],[3740,4193,3743],[3742,4195,3745],[3742,3743,4192],[3744,3745,4194],[3744,4197,3747],[3746,3747,4196],[3748,3749,4198],[3746,4199,3749],[3750,3751,4200],[3751,3752,4201],[3752,3753,4202],[3753,3754,4203],[3754,3755,4204],[3755,3758,4205],[3756,3757,4206],[3664,4207,3757],[3758,3759,4208],[3756,4211,3761],[3760,4212,3762],[3760,3761,4210],[3762,4213,3763],[3763,4220,3770],[3759,3764,4209],[3764,3765,4214],[3765,3766,4215],[3766,3767,4216],[3767,3768,4217],[3769,3770,4219],[3771,3772,4221],[3769,4222,3772],[3768,3779,4218],[3748,4225,3775],[3773,4234,3784],[3773,3774,4223],[3776,3777,4226],[3775,4227,3777],[3774,3778,4224],[3776,4228,3778],[3779,3780,4229],[3780,3781,4230],[3781,3785,4231],[3782,4235,3785],[3782,3783,4232],[3783,3784,4233],[3771,4236,3786],[3786,3787,3790],[3786,3790,3791],[3788,3794,3791],[3791,3794,3792],[3679,3786,3791],[3789,3791,3790],[3679,3791,3792],[3792,3794,3793],[3681,3792,3795],[3797,3801,3799],[3797,3799,3798],[3799,3804,3808],[3800,3803,3801],[3802,3804,3803],[3801,3803,3804],[3796,3801,3797],[3799,3801,3804],[3799,3806,3805],[3799,3808,3806],[3806,3808,3807],[3804,3809,3820],[3804,3822,3808],[3804,3820,3847],[3809,3811,3810],[3809,3810,3812],[3810,3813,3812],[3812,3815,3814],[3812,3814,3816],[3809,3812,3820],[3814,3817,3816],[3812,3816,3820],[3816,3819,3818],[3816,3818,3820],[3818,3821,3820],[3804,3847,3822],[3822,3824,3823],[3824,3826,3825],[3822,3826,3824],[3822,3836,3826],[3826,3829,3827],[3822,3840,3836],[3692,3828,3831],[3826,3836,3829],[3831,3833,3832],[3831,3832,3835],[3691,3831,3856],[3832,3834,3835],[3831,3835,3856],[3829,3836,3830],[3836,3838,3837],[3838,3840,3839],[3836,3840,3838],[3822,3847,3840],[3820,3843,3847],[3841,3852,3842],[3842,3847,3843],[3843,3844,3846],[3842,3846,3845],[3842,3843,3846],[3847,3849,3848],[3847,3850,3849],[3842,3850,3847],[3850,3852,3851],[3842,3852,3850],[3849,3850,3853],[3835,3855,3854],[3835,3854,3856],[3854,3857,3856],[3711,3856,3858],[3858,3859,3862],[3860,3866,3863],[3711,3858,3863],[3861,3863,3862],[3858,3862,3863],[3711,3863,3864],[3864,3866,3865],[3863,3866,3864],[3713,3864,3867],[3869,3876,3871],[3869,3871,3870],[3871,3875,3880],[3872,3874,3876],[3873,3875,3874],[3874,3875,3876],[3868,3876,3869],[3871,3876,3875],[3871,3878,3877],[3871,3880,3878],[3878,3880,3879],[3881,3883,3882],[3881,3882,3885],[3882,3884,3885],[3885,3887,3886],[3885,3886,3888],[3881,3885,3893],[3886,3889,3888],[3885,3888,3893],[3888,3891,3890],[3888,3890,3893],[3890,3892,3893],[3787,4240,3790],[3786,4237,3787],[3788,4244,3794],[3788,3791,4238],[3789,4241,3791],[3789,3790,4239],[3792,4245,3795],[3792,3793,4242],[3793,3794,4243],[3796,3797,4246],[3797,3798,4247],[3799,3805,4249],[3798,3799,4248],[3800,3801,4250],[3802,3803,4252],[3800,4253,3803],[3802,4254,3804],[3796,4251,3801],[3805,3806,4255],[3806,3807,4256],[3807,3808,4257],[3804,4259,3809],[3808,3822,4258],[3809,4261,3811],[3810,3811,4260],[3812,3813,4262],[3810,4263,3813],[3812,4265,3815],[3814,3815,4264],[3816,3817,4266],[3814,4267,3817],[3818,3819,4268],[3816,4269,3819],[3820,3821,4270],[3818,4271,3821],[3822,3823,4272],[3823,3824,4273],[3824,3825,4274],[3825,3826,4275],[3826,3827,4276],[3827,3829,4277],[3828,4281,3831],[3692,4278,3828],[3829,3830,4279],[3831,4283,3833],[3832,3833,4282],[3834,4285,3835],[3832,4284,3834],[3830,3836,4280],[3836,3837,4286],[3837,3838,4287],[3838,3839,4288],[3839,3840,4289],[3840,3847,4290],[3820,4293,3843],[3841,4302,3852],[3841,3842,4291],[3844,4296,3846],[3843,4294,3844],[3842,3845,4292],[3845,3846,4295],[3847,3848,4297],[3848,3849,4298],[3849,3853,4299],[3850,4303,3853],[3850,3851,4300],[3851,3852,4301],[3854,3855,4304],[3835,4305,3855],[3856,3857,4306],[3854,4307,3857],[3856,4308,3858],[3859,4312,3862],[3858,4309,3859],[3860,4316,3866],[3860,3863,4310],[3861,4313,3863],[3861,3862,4311],[3864,3865,4314],[3865,3866,4315],[3864,4317,3867],[3868,3869,4318],[3869,3870,4319],[3871,3877,4321],[3870,3871,4320],[3872,3876,4322],[3873,3874,4323],[3872,4324,3874],[3873,4325,3875],[3868,4326,3876],[3877,3878,4327],[3878,3879,4328],[3879,3880,4329],[3875,4331,3881],[3881,4333,3883],[3882,3883,4332],[3884,4335,3885],[3882,4334,3884],[3885,4337,3887],[3886,3887,4336],[3888,3889,4338],[3886,4339,3889],[3890,3891,4340],[3888,4341,3891],[3892,4343,3893],[3890,4342,3892],[1751,2375,4164],[3714,4164,4166],[3716,4166,4165],[3718,4168,4167],[3720,4170,4168],[3719,4169,4170],[3715,4165,4169],[3722,4172,4171],[3723,4173,4172],[3717,4167,4173],[3721,4171,4099],[3725,4175,4174],[3726,4176,4175],[3733,4183,4177],[3727,4177,4176],[3728,4178,4181],[3729,4179,4178],[3730,4180,4182],[3731,4181,4180],[3724,4174,4179],[3734,4184,4183],[3735,4185,4184],[3736,4186,4185],[3732,4182,4187],[3737,4187,4189],[3738,4188,4191],[3739,4189,4188],[3741,4191,4190],[3740,4190,4193],[3742,4192,4195],[3743,4193,4192],[3745,4195,4194],[3744,4194,4197],[3746,4196,4199],[3747,4197,4196],[3749,4199,4198],[3748,4198,4225],[3750,4200,4186],[3751,4201,4200],[3752,4202,4201],[3753,4203,4202],[3754,4204,4203],[3755,4205,4204],[3758,4208,4205],[3757,4207,4206],[3759,4209,4208],[3756,4206,4211],[3760,4210,4212],[3761,4211,4210],[3762,4212,4213],[3763,4213,4220],[3764,4214,4209],[3765,4215,4214],[3766,4216,4215],[3767,4217,4216],[3768,4218,4217],[3769,4219,4222],[3770,4220,4219],[3772,4222,4221],[3779,4229,4218],[3773,4223,4234],[3774,4224,4223],[3777,4227,4226],[3775,4225,4227],[3778,4228,4224],[3776,4226,4228],[3780,4230,4229],[3781,4231,4230],[3782,4232,4235],[3783,4233,4232],[3784,4234,4233],[3785,4235,4231],[3771,4221,4236],[3787,4237,4240],[3786,4236,4237],[3788,4238,4244],[3791,4241,4238],[3789,4239,4241],[3790,4240,4239],[3792,4242,4245],[3793,4243,4242],[3794,4244,4243],[3795,4245,4131],[3797,4247,4246],[3798,4248,4247],[3799,4249,4248],[3800,4250,4253],[3801,4251,4250],[3802,4252,4254],[3803,4253,4252],[3796,4246,4251],[3805,4255,4249],[3806,4256,4255],[3807,4257,4256],[3808,4258,4257],[3804,4254,4259],[3809,4259,4261],[3810,4260,4263],[3811,4261,4260],[3813,4263,4262],[3812,4262,4265],[3814,4264,4267],[3815,4265,4264],[3817,4267,4266],[3816,4266,4269],[3818,4268,4271],[3819,4269,4268],[3821,4271,4270],[3820,4270,4293],[3822,4272,4258],[3823,4273,4272],[3824,4274,4273],[3825,4275,4274],[3826,4276,4275],[3827,4277,4276],[3829,4279,4277],[3828,4278,4281],[3830,4280,4279],[3831,4281,4283],[3832,4282,4284],[3833,4283,4282],[3834,4284,4285],[3835,4285,4305],[3836,4286,4280],[3837,4287,4286],[3838,4288,4287],[3839,4289,4288],[3840,4290,4289],[3847,4297,4290],[3841,4291,4302],[3842,4292,4291],[3844,4294,4296],[3843,4293,4294],[3845,4295,4292],[3846,4296,4295],[3848,4298,4297],[3849,4299,4298],[3850,4300,4303],[3851,4301,4300],[3852,4302,4301],[3853,4303,4299],[3854,4304,4307],[3855,4305,4304],[3857,4307,4306],[3856,4306,4308],[3859,4309,4312],[3858,4308,4309],[3860,4310,4316],[3863,4313,4310],[3861,4311,4313],[3862,4312,4311],[3864,4314,4317],[3865,4315,4314],[3866,4316,4315],[3867,4317,4163],[3869,4319,4318],[3870,4320,4319],[3871,4321,4320],[3872,4322,4324],[3876,4326,4322],[3873,4323,4325],[3874,4324,4323],[3868,4318,4326],[3877,4327,4321],[3878,4328,4327],[3879,4329,4328],[3880,4330,4329],[3875,4325,4331],[3881,4331,4333],[3882,4332,4334],[3883,4333,4332],[3884,4334,4335],[3885,4335,4337],[3886,4336,4339],[3887,4337,4336],[3889,4339,4338],[3888,4338,4341],[3891,4341,4340],[3892,4342,4343],[3890,4340,4342],[3895,3897,3901],[3896,3903,3897],[3897,3903,3901],[3898,3901,3900],[3898,3900,3899],[3898,3902,3901],[3900,3901,3903],[3900,3903,3907],[3900,3905,3904],[3900,3907,3905],[3905,3907,3906],[3903,3908,3907],[3908,3910,3909],[3908,3909,3975],[3907,3908,3923],[3907,3923,3911],[3911,3913,3912],[3913,3915,3914],[3911,3915,3913],[3915,3917,3916],[3911,3919,3915],[3911,3923,3919],[3915,3919,3917],[3917,3919,3918],[3919,3921,3920],[3921,3923,3922],[3919,3923,3921],[3908,4002,3923],[3923,4002,3924],[3924,3926,3925],[3924,4008,3926],[3895,3901,4345],[3896,3897,4346],[3895,4347,3897],[3898,4352,3902],[3898,3899,4348],[3899,3900,4349],[3900,3904,4350],[3901,3902,4351],[3896,4353,3903],[3904,3905,4354],[3905,3906,4355],[3906,3907,4356],[3907,3911,4357],[3903,4358,3908],[3908,4360,3910],[3909,3910,4359],[3911,3912,4361],[3912,3913,4362],[3913,3914,4363],[3914,3915,4364],[3915,3916,4365],[3916,3917,4366],[3917,3918,4367],[3918,3919,4368],[3919,3920,4369],[3920,3921,4370],[3921,3922,4371],[3922,3923,4372],[3923,3924,4373],[3924,3925,4374],[3925,3926,4375],[3926,4011,4376],[3927,3928,3931],[3928,3929,3931],[3894,3929,3928],[3929,3930,3932],[3929,3932,3931],[3931,3932,3933],[3894,3928,4344],[3927,4378,3928],[3894,4379,3929],[3929,4380,3930],[3927,3931,4377],[3931,3933,4381],[3930,4382,3932],[3932,4383,3933],[3934,3936,3940],[3935,3942,3936],[3936,3942,3940],[3937,3940,3939],[3937,3939,3938],[3937,3941,3940],[3939,3940,3942],[3939,3942,3946],[3939,3944,3943],[3939,3946,3944],[3944,3946,3945],[3942,3947,3946],[3947,3949,3948],[3947,3948,4047],[3946,3962,3950],[3950,3952,3951],[3952,3954,3953],[3950,3954,3952],[3954,3956,3955],[3950,3958,3954],[3950,3962,3958],[3946,3947,3962],[3947,4075,3962],[3954,3958,3956],[3956,3958,3957],[3958,3960,3959],[3960,3962,3961],[3958,3962,3960],[3962,4075,3963],[3963,3965,3964],[3963,4080,3965],[3934,3940,4384],[3935,3936,4385],[3934,4386,3936],[3937,4391,3941],[3937,3938,4387],[3938,3939,4388],[3939,3943,4389],[3940,3941,4390],[3935,4392,3942],[3943,3944,4393],[3944,3945,4394],[3945,3946,4395],[3942,4397,3947],[3947,4399,3949],[3948,3949,4398],[3946,3950,4396],[3950,3951,4400],[3951,3952,4401],[3952,3953,4402],[3953,3954,4403],[3954,3955,4404],[3955,3956,4405],[3956,3957,4406],[3957,3958,4407],[3958,3959,4408],[3959,3960,4409],[3960,3961,4410],[3961,3962,4411],[3962,3963,4412],[3963,3964,4413],[3964,3965,4414],[3965,4083,4415],[3901,4351,4345],[3896,4346,4353],[3897,4347,4346],[3895,4345,4347],[3898,4348,4352],[3899,4349,4348],[3900,4350,4349],[3902,4352,4351],[3904,4354,4350],[3905,4355,4354],[3906,4356,4355],[3907,4357,4356],[3903,4353,4358],[3908,4358,4360],[3909,4359,4422],[3910,4360,4359],[3911,4361,4357],[3912,4362,4361],[3913,4363,4362],[3914,4364,4363],[3915,4365,4364],[3916,4366,4365],[3917,4367,4366],[3918,4368,4367],[3919,4369,4368],[3920,4370,4369],[3921,4371,4370],[3922,4372,4371],[3923,4373,4372],[3924,4374,4373],[3925,4375,4374],[3926,4376,4375],[3928,4378,4344],[3927,4377,4378],[3894,4344,4379],[3929,4379,4380],[3931,4381,4377],[3933,4383,4381],[3930,4380,4382],[3932,4382,4383],[3935,4385,4392],[3936,4386,4385],[3934,4384,4386],[3937,4387,4391],[3938,4388,4387],[3939,4389,4388],[3940,4390,4384],[3941,4391,4390],[3943,4393,4389],[3944,4394,4393],[3945,4395,4394],[3946,4396,4395],[3942,4392,4397],[3947,4397,4399],[3948,4398,4494],[3949,4399,4398],[3950,4400,4396],[3951,4401,4400],[3952,4402,4401],[3953,4403,4402],[3954,4404,4403],[3955,4405,4404],[3956,4406,4405],[3957,4407,4406],[3958,4408,4407],[3959,4409,4408],[3960,4410,4409],[3961,4411,4410],[3962,4412,4411],[3963,4413,4412],[3964,4414,4413],[3965,4415,4414],[3875,3966,3880],[3875,3881,3966],[3881,3995,3966],[3881,3893,3991],[3881,3991,3995],[3966,3968,3967],[3968,3970,3969],[3966,3970,3968],[3966,3980,3970],[3970,3973,3971],[3966,3984,3980],[3909,3972,3975],[3970,3980,3973],[3975,3977,3976],[3975,3976,3979],[3908,3975,3988],[3976,3978,3979],[3975,3979,3988],[3973,3980,3974],[3980,3982,3981],[3982,3984,3983],[3980,3984,3982],[3979,3986,3985],[3979,3985,3988],[3985,3987,3988],[3966,3995,3984],[3908,3988,4002],[3989,4000,3990],[3990,3995,3991],[3991,3992,3994],[3990,3994,3993],[3990,3991,3994],[3995,3997,3996],[3995,3998,3997],[3990,3998,3995],[3998,4000,3999],[3990,4000,3998],[3997,3998,4001],[4002,4003,4006],[4004,4010,4007],[3924,4002,4007],[4005,4007,4006],[4002,4006,4007],[3924,4007,4008],[4008,4010,4009],[4007,4010,4008],[3926,4008,4011],[4013,4020,4015],[4013,4015,4014],[4015,4019,4024],[4016,4018,4020],[4017,4019,4018],[4018,4019,4020],[4012,4020,4013],[4015,4020,4019],[4015,4022,4021],[4015,4024,4022],[4022,4024,4023],[4019,4025,4024],[4025,4027,4026],[4025,4026,4029],[4026,4028,4029],[4029,4031,4030],[4029,4030,4032],[4025,4029,4037],[4030,4033,4032],[4029,4032,4037],[4032,4035,4034],[4032,4034,4037],[4034,4036,4037],[4024,4025,4056],[4024,4056,4038],[4025,4063,4056],[4025,4037,4063],[3880,3966,4330],[3893,4441,3991],[3966,3967,4416],[3967,3968,4417],[3968,3969,4418],[3969,3970,4419],[3970,3971,4420],[3971,3973,4421],[3972,4425,3975],[3909,4422,3972],[3973,3974,4423],[3975,4427,3977],[3976,3977,4426],[3978,4429,3979],[3976,4428,3978],[3974,3980,4424],[3980,3981,4430],[3981,3982,4431],[3982,3983,4432],[3983,3984,4433],[3985,3986,4435],[3979,4436,3986],[3987,4438,3988],[3985,4437,3987],[3984,3995,4434],[3989,4450,4000],[3989,3990,4439],[3992,4444,3994],[3991,4442,3992],[3993,3994,4443],[3990,3993,4440],[3995,3996,4445],[3996,3997,4446],[3997,4001,4447],[3998,3999,4448],[3999,4000,4449],[3998,4451,4001],[3988,4452,4002],[4003,4456,4006],[4002,4453,4003],[4004,4007,4454],[4005,4006,4455],[4005,4457,4007],[4008,4009,4458],[4009,4010,4459],[4004,4460,4010],[4008,4461,4011],[4012,4013,4462],[4013,4014,4463],[4015,4021,4465],[4014,4015,4464],[4016,4020,4466],[4017,4018,4467],[4016,4468,4018],[4017,4469,4019],[4012,4470,4020],[4021,4022,4471],[4022,4023,4472],[4023,4024,4473],[4019,4475,4025],[4025,4477,4027],[4026,4027,4476],[4026,4478,4028],[4029,4481,4031],[4028,4479,4029],[4030,4031,4480],[4032,4033,4482],[4030,4483,4033],[4034,4035,4484],[4032,4485,4035],[4036,4487,4037],[4034,4486,4036],[4024,4038,4474],[4037,4513,4063],[4038,4040,4039],[4040,4042,4041],[4038,4042,4040],[4042,4045,4043],[4038,4052,4042],[4038,4056,4052],[3948,4044,4047],[4042,4052,4045],[4047,4049,4048],[4047,4048,4051],[3947,4047,4060],[4048,4050,4051],[4045,4052,4046],[4052,4054,4053],[4054,4056,4055],[4052,4056,4054],[4056,4063,4067],[4047,4051,4060],[4051,4058,4057],[4051,4057,4060],[4057,4059,4060],[3947,4060,4075],[4061,4072,4062],[4062,4067,4063],[4063,4064,4066],[4062,4066,4065],[4062,4063,4066],[4067,4069,4068],[4067,4070,4069],[4062,4070,4067],[4070,4072,4071],[4062,4072,4070],[4069,4070,4073],[4074,4078,4075],[4076,4082,4079],[3963,4075,4079],[4077,4079,4078],[4075,4078,4079],[3963,4079,4080],[4080,4082,4081],[4079,4082,4080],[3965,4080,4083],[4038,4039,4488],[4039,4040,4489],[4040,4041,4490],[4041,4042,4491],[4042,4043,4492],[4043,4045,4493],[3948,4494,4044],[4045,4046,4495],[4047,4499,4049],[4044,4497,4047],[4048,4049,4498],[4050,4501,4051],[4048,4500,4050],[4046,4052,4496],[4052,4053,4502],[4053,4054,4503],[4054,4055,4504],[4055,4056,4505],[4056,4067,4506],[4057,4058,4507],[4051,4508,4058],[4059,4510,4060],[4057,4509,4059],[4061,4062,4511],[4064,4516,4066],[4063,4514,4064],[4065,4066,4515],[4062,4065,4512],[4067,4068,4517],[4068,4069,4518],[4069,4073,4519],[4070,4071,4520],[4071,4072,4521],[4061,4522,4072],[4070,4523,4073],[4060,4525,4075],[4074,4528,4078],[4074,4075,4524],[4076,4079,4526],[4077,4078,4527],[4077,4529,4079],[4080,4081,4530],[4081,4082,4531],[4076,4532,4082],[4080,4533,4083],[3966,4416,4330],[3893,4343,4441],[3967,4417,4416],[3968,4418,4417],[3969,4419,4418],[3970,4420,4419],[3971,4421,4420],[3973,4423,4421],[3972,4422,4425],[3974,4424,4423],[3975,4425,4427],[3976,4426,4428],[3977,4427,4426],[3978,4428,4429],[3979,4429,4436],[3980,4430,4424],[3981,4431,4430],[3982,4432,4431],[3983,4433,4432],[3984,4434,4433],[3986,4436,4435],[3987,4437,4438],[3985,4435,4437],[3995,4445,4434],[3988,4438,4452],[3989,4439,4450],[3990,4440,4439],[3992,4442,4444],[3991,4441,4442],[3993,4443,4440],[3994,4444,4443],[3996,4446,4445],[3997,4447,4446],[3998,4448,4451],[3999,4449,4448],[4000,4450,4449],[4001,4451,4447],[4003,4453,4456],[4002,4452,4453],[4004,4454,4460],[4007,4457,4454],[4005,4455,4457],[4006,4456,4455],[4008,4458,4461],[4009,4459,4458],[4010,4460,4459],[4011,4461,4376],[4013,4463,4462],[4014,4464,4463],[4015,4465,4464],[4016,4466,4468],[4017,4467,4469],[4018,4468,4467],[4020,4470,4466],[4012,4462,4470],[4021,4471,4465],[4022,4472,4471],[4023,4473,4472],[4024,4474,4473],[4019,4469,4475],[4025,4475,4477],[4026,4476,4478],[4027,4477,4476],[4028,4478,4479],[4029,4479,4481],[4030,4480,4483],[4031,4481,4480],[4033,4483,4482],[4032,4482,4485],[4035,4485,4484],[4036,4486,4487],[4034,4484,4486],[4038,4488,4474],[4037,4487,4513],[4039,4489,4488],[4040,4490,4489],[4041,4491,4490],[4042,4492,4491],[4043,4493,4492],[4044,4494,4497],[4045,4495,4493],[4046,4496,4495],[4047,4497,4499],[4049,4499,4498],[4050,4500,4501],[4048,4498,4500],[4051,4501,4508],[4052,4502,4496],[4053,4503,4502],[4054,4504,4503],[4055,4505,4504],[4056,4506,4505],[4067,4517,4506],[4058,4508,4507],[4059,4509,4510],[4057,4507,4509],[4061,4511,4522],[4062,4512,4511],[4064,4514,4516],[4063,4513,4514],[4065,4515,4512],[4066,4516,4515],[4068,4518,4517],[4069,4519,4518],[4071,4521,4520],[4072,4522,4521],[4073,4523,4519],[4070,4520,4523],[4060,4510,4525],[4074,4524,4528],[4075,4525,4524],[4076,4526,4532],[4079,4529,4526],[4077,4527,4529],[4078,4528,4527],[4081,4531,4530],[4082,4532,4531],[4083,4533,4415],[4080,4530,4533],[4084,4085,4086],[4084,4086,4088],[4086,4087,4088],[4084,4088,4092],[4088,4089,4090],[4088,4090,4092],[4084,4092,4096],[2195,4084,4097],[2195,4097,2375],[4084,4096,4097],[4090,4091,4092],[4092,4093,4094],[4094,4095,4096],[4092,4094,4096],[4097,4098,4099],[4097,4099,4172],[4100,4101,4103],[4102,4103,4108],[4101,4108,4103],[4101,4104,4106],[4104,4105,4106],[4101,4107,4104],[4101,4106,4108],[4106,4112,4108],[4106,4109,4110],[4106,4110,4112],[4110,4111,4112],[4108,4221,4113],[4113,4114,4115],[4113,4206,4114],[4108,4112,4116],[4108,4129,4221],[4108,4116,4129],[4116,4117,4118],[4116,4118,4120],[4118,4119,4120],[4116,4120,4124],[4120,4121,4122],[4120,4122,4124],[4116,4124,4128],[4122,4123,4124],[4124,4125,4126],[4126,4127,4128],[4124,4126,4128],[4116,4128,4129],[4129,4130,4131],[4129,4131,4242],[4132,4138,4134],[4133,4134,4140],[4134,4138,4140],[4135,4137,4138],[4135,4136,4137],[4135,4138,4139],[4137,4140,4138],[4137,4147,4140],[4140,4306,4141],[4141,4142,4143],[4141,4281,4142],[4137,4144,4145],[4137,4145,4147],[4145,4146,4147],[4140,4147,4148],[4140,4148,4161],[4140,4161,4306],[4148,4149,4150],[4150,4151,4152],[4148,4150,4152],[4148,4152,4156],[4152,4153,4154],[4148,4156,4160],[4152,4154,4156],[4154,4155,4156],[4156,4157,4158],[4158,4159,4160],[4156,4158,4160],[4148,4160,4161],[4161,4162,4163],[4161,4163,4314],[2375,4097,4164],[4164,4165,4166],[4164,4170,4165],[4167,4168,4170],[4167,4170,4172],[4097,4170,4164],[4165,4170,4169],[4099,4171,4172],[4097,4172,4170],[4167,4172,4173],[4175,4177,4179],[4175,4176,4177],[4177,4186,4182],[4178,4179,4181],[4180,4181,4182],[4179,4182,4181],[4174,4175,4179],[4177,4182,4179],[4177,4183,4184],[4177,4184,4186],[4184,4185,4186],[4182,4186,4200],[4182,4200,4187],[4187,4188,4189],[4187,4190,4188],[4188,4190,4191],[4190,4192,4193],[4190,4194,4192],[4187,4198,4190],[4192,4194,4195],[4190,4198,4194],[4194,4196,4197],[4194,4198,4196],[4196,4198,4199],[4187,4225,4198],[4187,4200,4229],[4200,4201,4202],[4200,4202,4204],[4202,4203,4204],[4200,4204,4214],[4204,4205,4208],[4204,4208,4214],[4200,4214,4218],[4114,4206,4207],[4206,4210,4211],[4206,4213,4210],[4113,4221,4206],[4210,4213,4212],[4206,4221,4213],[4208,4209,4214],[4214,4215,4216],[4216,4217,4218],[4214,4216,4218],[4213,4219,4220],[4213,4221,4219],[4219,4221,4222],[4200,4218,4229],[4187,4229,4225],[4223,4224,4234],[4224,4232,4234],[4224,4225,4229],[4225,4226,4227],[4224,4226,4225],[4224,4228,4226],[4229,4230,4231],[4229,4231,4232],[4231,4235,4232],[4224,4229,4232],[4232,4233,4234],[4129,4236,4221],[4236,4240,4237],[4236,4241,4240],[4238,4241,4244],[4241,4242,4244],[4129,4241,4236],[4239,4240,4241],[4129,4242,4241],[4242,4243,4244],[4131,4245,4242],[4247,4249,4251],[4247,4248,4249],[4249,4258,4254],[4250,4251,4253],[4252,4253,4254],[4251,4254,4253],[4246,4247,4251],[4249,4254,4251],[4249,4255,4256],[4249,4256,4258],[4256,4257,4258],[4254,4270,4259],[4254,4258,4272],[4254,4297,4270],[4259,4260,4261],[4259,4262,4260],[4260,4262,4263],[4262,4264,4265],[4262,4266,4264],[4259,4270,4262],[4264,4266,4267],[4262,4270,4266],[4266,4268,4269],[4266,4270,4268],[4268,4270,4271],[4254,4272,4297],[4272,4273,4274],[4274,4275,4276],[4272,4274,4276],[4272,4276,4286],[4276,4277,4279],[4272,4286,4290],[4142,4281,4278],[4276,4279,4286],[4281,4282,4283],[4281,4285,4282],[4141,4306,4281],[4282,4285,4284],[4281,4306,4285],[4279,4280,4286],[4286,4287,4288],[4288,4289,4290],[4286,4288,4290],[4272,4290,4297],[4270,4297,4293],[4291,4292,4302],[4292,4293,4297],[4293,4296,4294],[4292,4295,4296],[4292,4296,4293],[4297,4298,4299],[4297,4299,4300],[4292,4297,4300],[4300,4301,4302],[4292,4300,4302],[4299,4303,4300],[4285,4304,4305],[4285,4306,4304],[4304,4306,4307],[4161,4308,4306],[4308,4312,4309],[4310,4313,4316],[4161,4313,4308],[4311,4312,4313],[4308,4313,4312],[4161,4314,4313],[4314,4315,4316],[4313,4314,4316],[4163,4317,4314],[4319,4321,4326],[4319,4320,4321],[4321,4330,4325],[4322,4326,4324],[4323,4324,4325],[4324,4326,4325],[4318,4319,4326],[4321,4325,4326],[4321,4327,4328],[4321,4328,4330],[4328,4329,4330],[4331,4332,4333],[4331,4335,4332],[4332,4335,4334],[4335,4336,4337],[4335,4338,4336],[4331,4343,4335],[4336,4338,4339],[4335,4343,4338],[4338,4340,4341],[4338,4343,4340],[4340,4343,4342],[4345,4351,4347],[4346,4347,4353],[4347,4351,4353],[4348,4350,4351],[4348,4349,4350],[4348,4351,4352],[4350,4353,4351],[4350,4357,4353],[4350,4354,4355],[4350,4355,4357],[4355,4356,4357],[4353,4357,4358],[4358,4359,4360],[4358,4425,4359],[4357,4373,4358],[4357,4361,4373],[4361,4362,4363],[4363,4364,4365],[4361,4363,4365],[4365,4366,4367],[4361,4365,4369],[4361,4369,4373],[4365,4367,4369],[4367,4368,4369],[4369,4370,4371],[4371,4372,4373],[4369,4371,4373],[4358,4373,4452],[4373,4374,4452],[4374,4375,4376],[4374,4376,4458],[4377,4381,4378],[4378,4381,4379],[4344,4378,4379],[4379,4382,4380],[4379,4381,4382],[4381,4383,4382],[4384,4390,4386],[4385,4386,4392],[4386,4390,4392],[4387,4389,4390],[4387,4388,4389],[4387,4390,4391],[4389,4392,4390],[4389,4396,4392],[4389,4393,4394],[4389,4394,4396],[4394,4395,4396],[4392,4396,4397],[4397,4398,4399],[4397,4497,4398],[4396,4400,4412],[4400,4401,4402],[4402,4403,4404],[4400,4402,4404],[4404,4405,4406],[4400,4404,4408],[4400,4408,4412],[4396,4412,4397],[4397,4412,4525],[4404,4406,4408],[4406,4407,4408],[4408,4409,4410],[4410,4411,4412],[4408,4410,4412],[4412,4413,4525],[4413,4414,4415],[4413,4415,4530],[4325,4330,4416],[4325,4416,4331],[4331,4416,4445],[4331,4441,4343],[4331,4445,4441],[4416,4417,4418],[4418,4419,4420],[4416,4418,4420],[4416,4420,4430],[4420,4421,4423],[4416,4430,4434],[4359,4425,4422],[4420,4423,4430],[4425,4426,4427],[4425,4429,4426],[4358,4438,4425],[4426,4429,4428],[4425,4438,4429],[4423,4424,4430],[4430,4431,4432],[4432,4433,4434],[4430,4432,4434],[4429,4435,4436],[4429,4438,4435],[4435,4438,4437],[4416,4434,4445],[4358,4452,4438],[4439,4440,4450],[4440,4441,4445],[4441,4444,4442],[4440,4443,4444],[4440,4444,4441],[4445,4446,4447],[4445,4447,4448],[4440,4445,4448],[4448,4449,4450],[4440,4448,4450],[4447,4451,4448],[4452,4456,4453],[4454,4457,4460],[4374,4457,4452],[4455,4456,4457],[4452,4457,4456],[4374,4458,4457],[4458,4459,4460],[4457,4458,4460],[4376,4461,4458],[4463,4465,4470],[4463,4464,4465],[4465,4474,4469],[4466,4470,4468],[4467,4468,4469],[4468,4470,4469],[4462,4463,4470],[4465,4469,4470],[4465,4471,4472],[4465,4472,4474],[4472,4473,4474],[4469,4474,4475],[4475,4476,4477],[4475,4479,4476],[4476,4479,4478],[4479,4480,4481],[4479,4482,4480],[4475,4487,4479],[4480,4482,4483],[4479,4487,4482],[4482,4484,4485],[4482,4487,4484],[4484,4487,4486],[4474,4506,4475],[4474,4488,4506],[4475,4506,4513],[4475,4513,4487],[4488,4489,4490],[4490,4491,4492],[4488,4490,4492],[4492,4493,4495],[4488,4492,4502],[4488,4502,4506],[4398,4497,4494],[4492,4495,4502],[4497,4498,4499],[4497,4501,4498],[4397,4510,4497],[4498,4501,4500],[4495,4496,4502],[4502,4503,4504],[4504,4505,4506],[4502,4504,4506],[4506,4517,4513],[4497,4510,4501],[4501,4507,4508],[4501,4510,4507],[4507,4510,4509],[4397,4525,4510],[4511,4512,4522],[4512,4513,4517],[4513,4516,4514],[4512,4515,4516],[4512,4516,4513],[4517,4518,4519],[4517,4519,4520],[4512,4517,4520],[4520,4521,4522],[4512,4520,4522],[4519,4523,4520],[4524,4525,4528],[4526,4529,4532],[4413,4529,4525],[4527,4528,4529],[4525,4529,4528],[4413,4530,4529],[4530,4531,4532],[4529,4530,4532],[4415,4533,4530]]],[[[-8.5763,-7.56825,4.4],[-8.79281,-7.22418,4.4],[-8.82,-7.05,4.4],[-8.79281,-6.87582,4.4],[-8.71141,-7.39728,4.4],[-7.52029,-8.20995,4.4],[-8.14862,-7.89956,4.4],[-8.38832,-7.73602,4.4],[-7.85868,-8.05786,4.4],[-9.62,-6.17991,4.4],[-9.51056,-6.05497,4.4],[-9.2388,-5.81776,4.4],[-8.71141,-6.70272,4.4],[-8.5763,-6.53175,4.4],[-8.91007,-5.58815,4.4],[-8.5264,-5.36755,4.4],[-8.38832,-6.36398,4.4],[-8.14862,-6.20044,4.4],[-7.85868,-6.04214,4.4],[-7.52029,-5.89005,4.4],[-8.09017,-5.15733,4.4],[-7.60406,-4.95878,4.4],[-7.13553,-8.35488,4.4],[-6.70678,-8.49177,4.4],[-6.23668,-8.61978,4.4],[-5.72813,-8.7381,4.4],[-5.18427,-8.84602,4.4],[-7.13553,-5.74512,4.4],[-6.70678,-5.60823,4.4],[-7.07107,-4.77312,4.4],[-6.23668,-5.48022,4.4],[-6.6,-4.6329,4.4],[-5.72813,-5.3619,4.4],[-5.18427,-5.25398,4.4],[-9.62,-0.02,4.4],[-6.6,-0.02,4.4],[-4.60844,-8.94286,4.4],[-4.0042,-9.02803,4.4],[-4.16062,-6.86062,4.4],[-4.06647,-6.93485,4.4],[-4.09977,-6.9126,4.4],[-4.13122,-6.88781,4.4],[-4.03154,-6.95441,4.4],[-3.99517,-6.97118,4.4],[-3.37527,-9.10101,4.4],[-2.72553,-9.16135,4.4],[-4.2126,-6.79977,4.4],[-4.25441,-6.73153,4.4],[-4.23485,-6.76647,4.4],[-4.28504,-6.6576,4.4],[-4.29591,-6.61906,4.4],[-4.30372,-6.57978,4.4],[-4.27118,-6.69517,4.4],[-4.30843,-6.54001,4.4],[-4.31,-6.5,4.4],[-4.30843,-6.45999,4.4],[-4.30372,-6.42022,4.4],[-4.29591,-6.38094,4.4],[-4.28504,-6.3424,4.4],[-4.27118,-6.30483,4.4],[-4.25441,-6.26847,4.4],[-4.23485,-6.23353,4.4],[-4.2126,-6.20023,4.4],[-4.18781,-6.83122,4.4],[-4.18781,-6.16878,4.4],[-4.16062,-6.13938,4.4],[-4.13122,-6.11219,4.4],[-4.09977,-6.0874,4.4],[-4.06647,-6.06515,4.4],[-4.03154,-6.04559,4.4],[-3.99517,-6.02882,4.4],[-3.9576,-6.01496,4.4],[-3.91906,-6.00409,4.4],[-3.87978,-5.99628,4.4],[-3.84001,-5.99157,4.4],[-3.8,-5.99,4.4],[-3.75999,-5.99157,4.4],[-3.72022,-5.99628,4.4],[-3.68094,-6.00409,4.4],[-3.6424,-6.01496,4.4],[-4.60844,-5.15714,4.4],[-4.0042,-5.07197,4.4],[-3.60483,-6.02882,4.4],[-3.37527,-4.99899,4.4],[-2.72553,-4.93865,4.4],[-2.05899,-9.20866,4.4],[-1.37975,-9.24267,4.4],[-1.39517,-7.97118,4.4],[-1.3576,-7.98504,4.4],[-1.31906,-7.99591,4.4],[-1.27978,-8.00372,4.4],[-1.24001,-8.00843,4.4],[-0.69201,-9.26316,4.4],[-1.2,-8.01,4.4],[-1.15999,-8.00843,4.4],[-1.12022,-8.00372,4.4],[-1.08094,-7.99591,4.4],[-1.0424,-7.98504,4.4],[-1.00483,-7.97118,4.4],[-0.96846,-7.95441,4.4],[-0.93353,-7.93485,4.4],[-0.90023,-7.9126,4.4],[-0.86878,-7.88781,4.4],[-0.83938,-7.86062,4.4],[-0.81219,-7.83122,4.4],[-0.7874,-7.79977,4.4],[-0.76515,-7.76647,4.4],[-0.74559,-7.73153,4.4],[-0.72882,-7.69517,4.4],[-0.71496,-7.6576,4.4],[-0.70409,-7.61906,4.4],[-0.69628,-7.57978,4.4],[-0.69157,-7.54001,4.4],[-0.69,-7.5,4.4],[-0.69157,-7.45999,4.4],[-1.00483,-7.02882,4.4],[-0.96846,-7.04559,4.4],[-0.93353,-7.06515,4.4],[-0.76515,-7.23353,4.4],[-0.81219,-7.16878,4.4],[-0.7874,-7.20023,4.4],[-0.69628,-7.42022,4.4],[-0.71496,-7.3424,4.4],[-0.70409,-7.38094,4.4],[-0.72882,-7.30483,4.4],[-0.74559,-7.26847,4.4],[-0.90023,-7.0874,4.4],[-0.86878,-7.11219,4.4],[-0.83938,-7.13938,4.4],[-2.05899,-4.89134,4.4],[-1.37975,-4.85733,4.4],[-0.69201,-4.83684,4.4],[-1.52646,-3.8682,4.4],[-1.45939,-3.67845,4.4],[-1.45391,-3.66543,4.4],[-1.34728,-3.44885,4.4],[-1.34167,-3.43872,4.4],[-1.20782,-3.22303,4.4],[-1.21281,-3.23045,4.4],[-0.78459,-3.83993,4.4],[-1.05699,-3.01587,4.4],[-1.0609,-3.02095,4.4],[-0.89357,-2.81477,4.4],[-0.7218,-2.61734,4.4],[-0.5458,-2.42125,4.4],[-0.36916,-2.22372,4.4],[-0.19661,-2.02336,4.4],[-0.0322,-1.81816,4.4],[-8.5763,-7.56825,4.8],[-8.79281,-7.22418,4.8],[-8.82,-7.05,4.8],[-8.79281,-6.87582,4.8],[-8.71141,-7.39728,4.8],[-7.52029,-8.20995,4.8],[-8.14862,-7.89956,4.8],[-8.38832,-7.73602,4.8],[-7.85868,-8.05786,4.8],[-9.62,-6.17991,4.8],[-9.51056,-6.05497,4.8],[-9.2388,-5.81776,4.8],[-8.71141,-6.70272,4.8],[-8.5763,-6.53175,4.8],[-8.91007,-5.58815,4.8],[-8.5264,-5.36755,4.8],[-8.38832,-6.36398,4.8],[-8.14862,-6.20044,4.8],[-7.85868,-6.04214,4.8],[-7.52029,-5.89005,4.8],[-8.09017,-5.15733,4.8],[-7.60406,-4.95878,4.8],[-7.13553,-8.35488,4.8],[-6.70678,-8.49177,4.8],[-6.23668,-8.61978,4.8],[-5.72813,-8.7381,4.8],[-5.18427,-8.84602,4.8],[-7.13553,-5.74512,4.8],[-6.70678,-5.60823,4.8],[-7.07107,-4.77312,4.8],[-6.23668,-5.48022,4.8],[-6.6,-4.6329,4.8],[-5.72813,-5.3619,4.8],[-5.18427,-5.25398,4.8],[-9.62,-0.02,4.8],[-6.6,-0.02,4.8],[-4.60844,-8.94286,4.8],[-4.0042,-9.02803,4.8],[-4.16062,-6.86062,4.8],[-4.06647,-6.93485,4.8],[-4.09977,-6.9126,4.8],[-4.13122,-6.88781,4.8],[-4.03154,-6.95441,4.8],[-3.99517,-6.97118,4.8],[-3.37527,-9.10101,4.8],[-2.72553,-9.16135,4.8],[-4.2126,-6.79977,4.8],[-4.25441,-6.73153,4.8],[-4.23485,-6.76647,4.8],[-4.28504,-6.6576,4.8],[-4.29591,-6.61906,4.8],[-4.30372,-6.57978,4.8],[-4.27118,-6.69517,4.8],[-4.30843,-6.54001,4.8],[-4.31,-6.5,4.8],[-4.30843,-6.45999,4.8],[-4.30372,-6.42022,4.8],[-4.29591,-6.38094,4.8],[-4.28504,-6.3424,4.8],[-4.27118,-6.30483,4.8],[-4.25441,-6.26847,4.8],[-4.23485,-6.23353,4.8],[-4.2126,-6.20023,4.8],[-4.18781,-6.83122,4.8],[-4.18781,-6.16878,4.8],[-4.16062,-6.13938,4.8],[-4.13122,-6.11219,4.8],[-4.09977,-6.0874,4.8],[-4.06647,-6.06515,4.8],[-4.03154,-6.04559,4.8],[-3.99517,-6.02882,4.8],[-3.9576,-6.01496,4.8],[-3.91906,-6.00409,4.8],[-3.87978,-5.99628,4.8],[-3.84001,-5.99157,4.8],[-3.8,-5.99,4.8],[-3.75999,-5.99157,4.8],[-3.72022,-5.99628,4.8],[-3.68094,-6.00409,4.8],[-3.6424,-6.01496,4.8],[-4.60844,-5.15714,4.8],[-4.0042,-5.07197,4.8],[-3.60483,-6.02882,4.8],[-3.37527,-4.99899,4.8],[-2.72553,-4.93865,4.8],[-2.05899,-9.20866,4.8],[-1.37975,-9.24267,4.8],[-1.39517,-7.97118,4.8],[-1.3576,-7.98504,4.8],[-1.31906,-7.99591,4.8],[-1.27978,-8.00372,4.8],[-1.24001,-8.00843,4.8],[-0.69201,-9.26316,4.8],[-1.2,-8.01,4.8],[-1.15999,-8.00843,4.8],[-1.12022,-8.00372,4.8],[-1.08094,-7.99591,4.8],[-1.0424,-7.98504,4.8],[-1.00483,-7.97118,4.8],[-0.96846,-7.95441,4.8],[-0.93353,-7.93485,4.8],[-0.90023,-7.9126,4.8],[-0.86878,-7.88781,4.8],[-0.83938,-7.86062,4.8],[-0.81219,-7.83122,4.8],[-0.7874,-7.79977,4.8],[-0.76515,-7.76647,4.8],[-0.74559,-7.73153,4.8],[-0.72882,-7.69517,4.8],[-0.71496,-7.6576,4.8],[-0.70409,-7.61906,4.8],[-0.69628,-7.57978,4.8],[-0.69157,-7.54001,4.8],[-0.69,-7.5,4.8],[-0.69157,-7.45999,4.8],[-1.00483,-7.02882,4.8],[-0.96846,-7.04559,4.8],[-0.93353,-7.06515,4.8],[-0.76515,-7.23353,4.8],[-0.81219,-7.16878,4.8],[-0.7874,-7.20023,4.8],[-0.69628,-7.42022,4.8],[-0.71496,-7.3424,4.8],[-0.70409,-7.38094,4.8],[-0.72882,-7.30483,4.8],[-0.74559,-7.26847,4.8],[-0.90023,-7.0874,4.8],[-0.86878,-7.11219,4.8],[-0.83938,-7.13938,4.8],[-2.05899,-4.89134,4.8],[-1.37975,-4.85733,4.8],[-0.69201,-4.83684,4.8],[-1.52646,-3.8682,4.8],[-1.45939,-3.67845,4.8],[-1.45391,-3.66543,4.8],[-1.34728,-3.44885,4.8],[-1.34167,-3.43872,4.8],[-1.20782,-3.22303,4.8],[-1.21281,-3.23045,4.8],[-0.78459,-3.83993,4.8],[-1.05699,-3.01587,4.8],[-1.0609,-3.02095,4.8],[-0.89357,-2.81477,4.8],[-0.7218,-2.61734,4.8],[-0.5458,-2.42125,4.8],[-0.36916,-2.22372,4.8],[-0.19661,-2.02336,4.8],[-0.0322,-1.81816,4.8],[-9.60153,0.92,4.4],[-9.59034,1.20478,4.4],[-9.50156,1.9549,4.4],[-9.3542,2.69574,4.4],[-9.14916,3.42274,4.4],[-8.88772,4.13141,4.4],[-8.57148,4.81739,4.4],[-6.54389,0.92,4.4],[-6.51874,1.13247,4.4],[-6.41764,1.64074,4.4],[-6.27697,2.13951,4.4],[-6.0976,2.62571,4.4],[-5.88064,3.09634,4.4],[-5.62743,3.54849,4.4],[-5.33951,3.97938,4.4],[-5.01868,4.38636,4.4],[-4.81806,4.60338,4.4],[-8.2024,5.47644,4.4],[-7.78274,6.10449,4.4],[-7.31511,6.69769,4.4],[-7.12165,6.90697,4.4],[-6.45697,7.57165,4.4],[-6.24769,7.76511,4.4],[-5.65449,8.23274,4.4],[-5.02644,8.6524,4.4],[-4.12847,5.24315,4.4],[-3.87938,5.43951,4.4],[-3.44849,5.72743,4.4],[-2.99634,5.98064,4.4],[-2.52571,6.19761,4.4],[-4.36739,9.02148,4.4],[-3.68141,9.33772,4.4],[-2.97274,9.59916,4.4],[-2.03951,6.37697,4.4],[-1.54074,6.51764,4.4],[-1.03247,6.61874,4.4],[-0.51783,6.67965,4.4],[-0.47,6.68153,4.4],[-2.24574,9.8042,4.4],[-1.5049,9.95156,4.4],[-0.75478,10.04035,4.4],[-0.47,10.05153,4.4],[-9.60153,0.92,4.8],[-9.59034,1.20478,4.8],[-9.50156,1.9549,4.8],[-9.3542,2.69574,4.8],[-9.14916,3.42274,4.8],[-8.88772,4.13141,4.8],[-8.57148,4.81739,4.8],[-6.54389,0.92,4.8],[-6.51874,1.13247,4.8],[-6.41764,1.64074,4.8],[-6.27697,2.13951,4.8],[-6.0976,2.62571,4.8],[-5.88064,3.09634,4.8],[-5.62743,3.54849,4.8],[-5.33951,3.97938,4.8],[-5.01868,4.38636,4.8],[-4.81806,4.60338,4.8],[-8.2024,5.47644,4.8],[-7.78274,6.10449,4.8],[-7.31511,6.69769,4.8],[-7.12165,6.90697,4.8],[-6.45697,7.57165,4.8],[-6.24769,7.76511,4.8],[-5.65449,8.23274,4.8],[-5.02644,8.6524,4.8],[-4.12847,5.24315,4.8],[-3.87938,5.43951,4.8],[-3.44849,5.72743,4.8],[-2.99634,5.98064,4.8],[-2.52571,6.19761,4.8],[-4.36739,9.02148,4.8],[-3.68141,9.33772,4.8],[-2.97274,9.59916,4.8],[-2.03951,6.37697,4.8],[-1.54074,6.51764,4.8],[-1.03247,6.61874,4.8],[-0.51783,6.67965,4.8],[-0.47,6.68153,4.8],[-2.24574,9.8042,4.8],[-1.5049,9.95156,4.8],[-0.75478,10.04035,4.8],[-0.47,10.05153,4.8],[0.0,-9.27,4.4],[0.69201,-9.26316,4.4],[1.37975,-9.24267,4.4],[2.05899,-9.20866,4.4],[1.86846,-6.86441,4.4],[1.90483,-6.88118,4.4],[0.0,-4.83,4.4],[0.69201,-4.83684,4.4],[1.64559,-6.64154,4.4],[1.61496,-6.5676,4.4],[1.62882,-6.60517,4.4],[1.6874,-6.70977,4.4],[1.71219,-6.74122,4.4],[1.80023,-6.8226,4.4],[1.76878,-6.79781,4.4],[1.73938,-6.77062,4.4],[1.66515,-6.67647,4.4],[1.60409,-6.52906,4.4],[1.59628,-6.48978,4.4],[1.59157,-6.45001,4.4],[1.59,-6.41,4.4],[1.59157,-6.36999,4.4],[1.59628,-6.33022,4.4],[1.60409,-6.29094,4.4],[1.61496,-6.2524,4.4],[1.62882,-6.21483,4.4],[1.64559,-6.17846,4.4],[1.66515,-6.14353,4.4],[1.6874,-6.11023,4.4],[1.71219,-6.07878,4.4],[1.73938,-6.04938,4.4],[1.76878,-6.02219,4.4],[1.80023,-5.9974,4.4],[1.83353,-6.84485,4.4],[1.83353,-5.97515,4.4],[1.86846,-5.95559,4.4],[1.90483,-5.93882,4.4],[1.9424,-5.92496,4.4],[1.98094,-5.91409,4.4],[2.02022,-5.90628,4.4],[2.05999,-5.90157,4.4],[2.1,-5.9,4.4],[2.14001,-5.90157,4.4],[2.17978,-5.90628,4.4],[2.21906,-5.91409,4.4],[2.2576,-5.92496,4.4],[2.29517,-5.93882,4.4],[1.37975,-4.85733,4.4],[2.05899,-4.89134,4.4],[2.72553,-9.16135,4.4],[3.37527,-9.10101,4.4],[4.0042,-9.02803,4.4],[4.60844,-8.94286,4.4],[3.90483,-7.69118,4.4],[3.9424,-7.70504,4.4],[3.98094,-7.71591,4.4],[4.02022,-7.72372,4.4],[4.05999,-7.72843,4.4],[4.1,-7.73,4.4],[4.14001,-7.72843,4.4],[4.17978,-7.72372,4.4],[4.21906,-7.71591,4.4],[4.2576,-7.70504,4.4],[4.29517,-7.69118,4.4],[4.33154,-7.67441,4.4],[4.36647,-7.65485,4.4],[4.39977,-7.6326,4.4],[4.43122,-7.60781,4.4],[4.46062,-7.58062,4.4],[4.48781,-7.55122,4.4],[4.5126,-7.51977,4.4],[4.53485,-7.48647,4.4],[4.46062,-6.85938,4.4],[4.48781,-6.88878,4.4],[4.55441,-7.45154,4.4],[4.57118,-7.41517,4.4],[4.58504,-7.3776,4.4],[4.59591,-7.33906,4.4],[4.60372,-7.29978,4.4],[4.60843,-7.26001,4.4],[4.61,-7.22,4.4],[4.60843,-7.17999,4.4],[4.57118,-7.02483,4.4],[4.60372,-7.14022,4.4],[4.59591,-7.10094,4.4],[4.58504,-7.0624,4.4],[4.53485,-6.95353,4.4],[4.55441,-6.98846,4.4],[4.5126,-6.92023,4.4],[2.72553,-4.93865,4.4],[3.37527,-4.99899,4.4],[4.29517,-6.74882,4.4],[4.33154,-6.76559,4.4],[4.36647,-6.78515,4.4],[4.43122,-6.83219,4.4],[4.39977,-6.8074,4.4],[4.0042,-5.07197,4.4],[4.60844,-5.15714,4.4],[0.0,-3.83,4.4],[0.78459,-3.83993,4.4],[1.56434,-3.86964,4.4],[2.33445,-3.91897,4.4],[2.38486,-3.92355,4.4],[2.37531,-3.04344,4.4],[2.37249,-3.03195,4.4],[2.30471,-2.80469,4.4],[2.30152,-2.79542,4.4],[1.95385,-2.04987,4.4],[2.09343,-2.31109,4.4],[2.09058,-2.30541,4.4],[1.95629,-2.05421,4.4],[2.21013,-2.56091,4.4],[2.20699,-2.55359,4.4],[0.12011,-1.60618,4.4],[0.25647,-1.38549,4.4],[0.3732,-1.15407,4.4],[0.46675,-0.9097,4.4],[0.53359,-0.64987,4.4],[0.57102,-0.3644,4.4],[0.66081,-0.26361,4.4],[0.78754,-0.31009,4.4],[1.01597,-0.62882,4.4],[1.79826,-1.78597,4.4],[1.62528,-1.51278,4.4],[1.4363,-1.22942,4.4],[1.23273,-0.93504,4.4],[2.42247,-3.73529,4.4],[2.42461,-3.71846,4.4],[2.43629,-3.50859,4.4],[2.43614,-3.49288,4.4],[2.41989,-3.27794,4.4],[2.41805,-3.26417,4.4],[5.18427,-8.84602,4.4],[5.72813,-8.7381,4.4],[6.23668,-8.61978,4.4],[6.70678,-8.49177,4.4],[7.13553,-8.35488,4.4],[5.18427,-5.25398,4.4],[5.72813,-5.3619,4.4],[7.13553,-5.74512,4.4],[6.23668,-5.48022,4.4],[6.6,-4.6329,4.4],[6.70678,-5.60823,4.4],[7.07107,-4.77312,4.4],[7.52029,-8.20995,4.4],[7.85868,-8.05786,4.4],[8.14862,-7.89956,4.4],[8.38832,-7.73602,4.4],[8.5763,-7.56825,4.4],[8.71141,-7.39728,4.4],[8.79281,-7.22418,4.4],[8.82,-7.05,4.4],[8.79281,-6.87582,4.4],[7.52029,-5.89005,4.4],[8.38832,-6.36398,4.4],[7.85868,-6.04214,4.4],[8.14862,-6.20044,4.4],[7.60406,-4.95878,4.4],[8.09017,-5.15733,4.4],[8.71141,-6.70272,4.4],[8.5763,-6.53175,4.4],[9.2388,-5.81776,4.4],[9.62,-6.17991,4.4],[9.51056,-6.05497,4.4],[8.5264,-5.36755,4.4],[8.91007,-5.58815,4.4],[6.6,-0.02,4.4],[9.62,-0.02,4.4],[0.0,-9.27,4.8],[0.69201,-9.26316,4.8],[1.37975,-9.24267,4.8],[2.05899,-9.20866,4.8],[1.86846,-6.86441,4.8],[1.90483,-6.88118,4.8],[0.0,-4.83,4.8],[0.69201,-4.83684,4.8],[1.64559,-6.64154,4.8],[1.61496,-6.5676,4.8],[1.62882,-6.60517,4.8],[1.6874,-6.70977,4.8],[1.71219,-6.74122,4.8],[1.80023,-6.8226,4.8],[1.76878,-6.79781,4.8],[1.73938,-6.77062,4.8],[1.66515,-6.67647,4.8],[1.60409,-6.52906,4.8],[1.59628,-6.48978,4.8],[1.59157,-6.45001,4.8],[1.59,-6.41,4.8],[1.59157,-6.36999,4.8],[1.59628,-6.33022,4.8],[1.60409,-6.29094,4.8],[1.61496,-6.2524,4.8],[1.62882,-6.21483,4.8],[1.64559,-6.17846,4.8],[1.66515,-6.14353,4.8],[1.6874,-6.11023,4.8],[1.71219,-6.07878,4.8],[1.73938,-6.04938,4.8],[1.76878,-6.02219,4.8],[1.80023,-5.9974,4.8],[1.83353,-6.84485,4.8],[1.83353,-5.97515,4.8],[1.86846,-5.95559,4.8],[1.90483,-5.93882,4.8],[1.9424,-5.92496,4.8],[1.98094,-5.91409,4.8],[2.02022,-5.90628,4.8],[2.05999,-5.90157,4.8],[2.1,-5.9,4.8],[2.14001,-5.90157,4.8],[2.17978,-5.90628,4.8],[2.21906,-5.91409,4.8],[2.2576,-5.92496,4.8],[2.29517,-5.93882,4.8],[1.37975,-4.85733,4.8],[2.05899,-4.89134,4.8],[2.72553,-9.16135,4.8],[3.37527,-9.10101,4.8],[4.0042,-9.02803,4.8],[4.60844,-8.94286,4.8],[3.90483,-7.69118,4.8],[3.9424,-7.70504,4.8],[3.98094,-7.71591,4.8],[4.02022,-7.72372,4.8],[4.05999,-7.72843,4.8],[4.1,-7.73,4.8],[4.14001,-7.72843,4.8],[4.17978,-7.72372,4.8],[4.21906,-7.71591,4.8],[4.2576,-7.70504,4.8],[4.29517,-7.69118,4.8],[4.33154,-7.67441,4.8],[4.36647,-7.65485,4.8],[4.39977,-7.6326,4.8],[4.43122,-7.60781,4.8],[4.46062,-7.58062,4.8],[4.48781,-7.55122,4.8],[4.5126,-7.51977,4.8],[4.53485,-7.48647,4.8],[4.46062,-6.85938,4.8],[4.48781,-6.88878,4.8],[4.55441,-7.45154,4.8],[4.57118,-7.41517,4.8],[4.58504,-7.3776,4.8],[4.59591,-7.33906,4.8],[4.60372,-7.29978,4.8],[4.60843,-7.26001,4.8],[4.61,-7.22,4.8],[4.60843,-7.17999,4.8],[4.57118,-7.02483,4.8],[4.60372,-7.14022,4.8],[4.59591,-7.10094,4.8],[4.58504,-7.0624,4.8],[4.53485,-6.95353,4.8],[4.55441,-6.98846,4.8],[4.5126,-6.92023,4.8],[2.72553,-4.93865,4.8],[3.37527,-4.99899,4.8],[4.29517,-6.74882,4.8],[4.33154,-6.76559,4.8],[4.36647,-6.78515,4.8],[4.43122,-6.83219,4.8],[4.39977,-6.8074,4.8],[4.0042,-5.07197,4.8],[4.60844,-5.15714,4.8],[0.0,-3.83,4.8],[0.78459,-3.83993,4.8],[1.56434,-3.86964,4.8],[2.33445,-3.91897,4.8],[2.38486,-3.92355,4.8],[2.37531,-3.04344,4.8],[2.37249,-3.03195,4.8],[2.30471,-2.80469,4.8],[2.30152,-2.79542,4.8],[1.95385,-2.04987,4.8],[2.09343,-2.31109,4.8],[2.09058,-2.30541,4.8],[1.95629,-2.05421,4.8],[2.21013,-2.56091,4.8],[2.20699,-2.55359,4.8],[0.12011,-1.60618,4.8],[0.25647,-1.38549,4.8],[0.3732,-1.15407,4.8],[0.46675,-0.9097,4.8],[0.53359,-0.64987,4.8],[0.57102,-0.3644,4.8],[0.66081,-0.26361,4.8],[0.78754,-0.31009,4.8],[1.01597,-0.62882,4.8],[1.79826,-1.78597,4.8],[1.62528,-1.51278,4.8],[1.4363,-1.22942,4.8],[1.23273,-0.93504,4.8],[2.42247,-3.73529,4.8],[2.42461,-3.71846,4.8],[2.43629,-3.50859,4.8],[2.43614,-3.49288,4.8],[2.41989,-3.27794,4.8],[2.41805,-3.26417,4.8],[5.18427,-8.84602,4.8],[5.72813,-8.7381,4.8],[6.23668,-8.61978,4.8],[6.70678,-8.49177,4.8],[7.13553,-8.35488,4.8],[5.18427,-5.25398,4.8],[5.72813,-5.3619,4.8],[7.13553,-5.74512,4.8],[6.23668,-5.48022,4.8],[6.6,-4.6329,4.8],[6.70678,-5.60823,4.8],[7.07107,-4.77312,4.8],[7.52029,-8.20995,4.8],[7.85868,-8.05786,4.8],[8.14862,-7.89956,4.8],[8.38832,-7.73602,4.8],[8.5763,-7.56825,4.8],[8.71141,-7.39728,4.8],[8.79281,-7.22418,4.8],[8.82,-7.05,4.8],[8.79281,-6.87582,4.8],[7.52029,-5.89005,4.8],[8.38832,-6.36398,4.8],[7.85868,-6.04214,4.8],[8.14862,-6.20044,4.8],[7.60406,-4.95878,4.8],[8.09017,-5.15733,4.8],[8.71141,-6.70272,4.8],[8.5763,-6.53175,4.8],[9.2388,-5.81776,4.8],[9.62,-6.17991,4.8],[9.51056,-6.05497,4.8],[8.5264,-5.36755,4.8],[8.91007,-5.58815,4.8],[6.6,-0.02,4.8],[9.62,-0.02,4.8],[0.47,6.68153,4.4],[0.51783,6.67965,4.4],[1.03247,6.61874,4.4],[2.03951,6.37697,4.4],[1.54074,6.51764,4.4],[0.47,10.05153,4.4],[0.75478,10.04035,4.4],[1.5049,9.95156,4.4],[2.24574,9.8042,4.4],[2.52571,6.19761,4.4],[2.99634,5.98064,4.4],[3.44849,5.72743,4.4],[3.87938,5.43951,4.4],[4.12847,5.24315,4.4],[2.97274,9.59916,4.4],[3.68141,9.33772,4.4],[4.36739,9.02148,4.4],[6.54389,0.92,4.4],[6.51874,1.13247,4.4],[6.27697,2.13951,4.4],[6.41764,1.64074,4.4],[6.0976,2.62571,4.4],[5.33951,3.97938,4.4],[5.88064,3.09634,4.4],[5.62743,3.54849,4.4],[4.81806,4.60338,4.4],[5.01868,4.38636,4.4],[9.60153,0.92,4.4],[9.59034,1.20478,4.4],[9.50156,1.9549,4.4],[9.3542,2.69574,4.4],[9.14916,3.42274,4.4],[8.88772,4.13141,4.4],[8.57148,4.81739,4.4],[6.45697,7.57165,4.4],[7.12165,6.90697,4.4],[5.02644,8.6524,4.4],[5.65449,8.23274,4.4],[6.24769,7.76511,4.4],[7.78274,6.10449,4.4],[8.2024,5.47644,4.4],[7.31511,6.69769,4.4],[0.47,6.68153,4.8],[0.51783,6.67965,4.8],[1.03247,6.61874,4.8],[2.03951,6.37697,4.8],[1.54074,6.51764,4.8],[0.47,10.05153,4.8],[0.75478,10.04035,4.8],[1.5049,9.95156,4.8],[2.24574,9.8042,4.8],[2.52571,6.19761,4.8],[2.99634,5.98064,4.8],[3.44849,5.72743,4.8],[3.87938,5.43951,4.8],[4.12847,5.24315,4.8],[2.97274,9.59916,4.8],[3.68141,9.33772,4.8],[4.36739,9.02148,4.8],[6.54389,0.92,4.8],[6.51874,1.13247,4.8],[6.27697,2.13951,4.8],[6.41764,1.64074,4.8],[6.0976,2.62571,4.8],[5.33951,3.97938,4.8],[5.88064,3.09634,4.8],[5.62743,3.54849,4.8],[4.81806,4.60338,4.8],[5.01868,4.38636,4.8],[9.60153,0.92,4.8],[9.59034,1.20478,4.8],[9.50156,1.9549,4.8],[9.3542,2.69574,4.8],[9.14916,3.42274,4.8],[8.88772,4.13141,4.8],[8.57148,4.81739,4.8],[6.45697,7.57165,4.8],[7.12165,6.90697,4.8],[5.02644,8.6524,4.8],[5.65449,8.23274,4.8],[6.24769,7.76511,4.8],[7.78274,6.10449,4.8],[8.2024,5.47644,4.8],[7.31511,6.69769,4.8]],[[3,0,1],[3,1,2],[1,0,4],[3,6,0],[6,23,5],[0,6,7],[6,5,8],[17,6,3],[13,3,12],[17,3,13],[17,13,16],[19,17,18],[28,6,17],[28,17,19],[5,23,22],[23,25,24],[28,23,6],[23,36,25],[25,36,26],[42,36,23],[42,23,28],[28,19,27],[32,28,30],[63,28,46],[41,28,38],[38,28,63],[40,28,41],[47,28,52],[48,28,47],[46,28,48],[49,28,50],[52,28,49],[39,28,40],[42,28,39],[50,28,80],[80,28,32],[80,32,33],[148,0,7],[149,1,4],[150,2,1],[151,3,2],[152,4,0],[156,8,5],[153,5,22],[155,7,6],[154,6,8],[157,9,10],[158,10,11],[159,11,14],[160,12,3],[161,13,12],[164,16,13],[162,14,15],[165,17,16],[166,18,17],[167,19,18],[175,27,19],[163,15,20],[168,20,21],[169,21,29],[170,22,23],[171,23,24],[172,24,25],[173,25,26],[174,26,36],[176,28,27],[177,29,31],[178,30,28],[180,32,30],[181,33,32],[34,10,9],[11,10,34],[11,34,14],[14,34,15],[15,34,20],[20,34,21],[21,34,35],[21,35,29],[29,35,31],[182,34,9],[183,35,34],[179,31,35],[36,44,37],[43,36,42],[36,85,44],[43,85,36],[44,85,45],[87,85,43],[50,80,51],[51,80,53],[53,80,54],[54,80,55],[55,80,56],[56,80,57],[57,80,58],[58,80,59],[59,80,60],[60,80,61],[61,80,62],[62,80,64],[64,80,65],[65,80,66],[66,80,67],[67,80,68],[68,80,69],[69,80,70],[70,80,71],[71,80,72],[72,80,73],[73,80,74],[74,80,75],[75,80,76],[76,80,77],[77,80,78],[78,80,79],[79,80,82],[83,80,81],[82,80,129],[129,80,83],[129,83,84],[85,92,86],[88,85,87],[89,85,88],[90,85,89],[91,85,90],[93,85,91],[94,85,93],[95,85,94],[96,85,95],[97,85,96],[98,85,97],[99,85,98],[100,85,99],[101,85,100],[102,85,101],[103,85,102],[104,85,103],[85,381,92],[104,381,85],[105,381,104],[106,381,105],[107,381,106],[108,381,107],[109,381,108],[110,381,109],[111,381,110],[112,381,111],[113,381,112],[115,388,116],[116,388,117],[117,388,126],[126,388,127],[128,388,119],[127,388,128],[82,129,115],[131,129,130],[115,129,387],[387,129,131],[184,36,37],[185,37,44],[189,41,38],[188,40,41],[187,39,40],[190,42,39],[191,43,42],[192,44,45],[193,45,85],[194,46,48],[195,47,52],[196,48,47],[197,49,50],[198,50,51],[199,51,53],[200,52,49],[201,53,54],[202,54,55],[203,55,56],[204,56,57],[205,57,58],[206,58,59],[207,59,60],[208,60,61],[209,61,62],[211,63,46],[186,38,63],[210,62,64],[212,64,65],[213,65,66],[214,66,67],[215,67,68],[216,68,69],[217,69,70],[218,70,71],[219,71,72],[220,72,73],[221,73,74],[222,74,75],[223,75,76],[224,76,77],[225,77,78],[226,78,79],[227,79,82],[228,80,33],[229,81,80],[230,82,115],[231,83,81],[232,84,83],[233,85,86],[235,87,43],[236,88,87],[237,89,88],[238,90,89],[239,91,90],[241,93,91],[234,86,92],[240,92,380],[242,94,93],[243,95,94],[244,96,95],[245,97,96],[246,98,97],[247,99,98],[248,100,99],[249,101,100],[250,102,101],[251,103,102],[252,104,103],[253,105,104],[254,106,105],[255,107,106],[256,108,107],[257,109,108],[258,110,109],[259,111,110],[260,112,111],[261,113,112],[262,114,113],[263,115,116],[264,116,117],[265,117,126],[266,118,125],[267,119,120],[268,120,118],[269,121,114],[271,123,121],[272,124,122],[270,122,123],[273,125,124],[274,126,127],[275,127,128],[276,128,119],[277,129,84],[278,130,129],[279,131,130],[554,386,131],[134,132,133],[136,132,134],[136,139,132],[136,134,135],[137,136,138],[140,139,136],[140,478,139],[140,136,137],[140,137,141],[143,140,142],[144,140,143],[145,140,144],[145,478,140],[146,478,145],[280,132,139],[281,133,132],[282,134,133],[283,135,134],[284,136,135],[286,138,136],[285,137,138],[287,139,478],[289,141,137],[288,140,141],[290,142,140],[291,143,142],[292,144,143],[293,145,144],[294,146,145],[295,147,146],[148,152,0],[155,148,7],[152,149,4],[149,150,1],[150,151,2],[153,156,5],[170,153,22],[154,155,6],[156,154,8],[158,157,10],[159,158,11],[162,159,14],[151,160,3],[160,161,12],[161,164,13],[163,162,15],[164,165,16],[165,166,17],[166,167,18],[167,175,19],[168,163,20],[169,168,21],[177,169,29],[171,170,23],[172,171,24],[173,172,25],[174,173,26],[175,176,27],[179,177,31],[176,178,28],[178,180,30],[180,181,32],[181,228,33],[151,149,148],[151,150,149],[149,152,148],[151,148,154],[154,153,171],[148,155,154],[154,156,153],[165,151,154],[161,160,151],[165,161,151],[165,164,161],[167,166,165],[176,165,154],[176,167,165],[153,170,171],[171,172,173],[176,154,171],[171,173,184],[173,174,184],[190,171,184],[190,176,171],[176,175,167],[180,178,176],[211,194,176],[189,186,176],[186,211,176],[188,189,176],[195,200,176],[196,195,176],[194,196,176],[197,198,176],[200,197,176],[187,188,176],[190,187,176],[198,228,176],[228,180,176],[228,181,180],[157,182,9],[182,183,34],[183,179,35],[182,157,158],[159,182,158],[159,162,182],[162,163,182],[163,168,182],[168,169,182],[169,183,182],[169,177,183],[177,179,183],[184,174,36],[185,184,37],[186,189,38],[189,188,41],[188,187,40],[187,190,39],[190,191,42],[192,185,44],[193,192,45],[191,235,43],[195,196,47],[200,195,52],[196,194,48],[198,197,50],[199,198,51],[201,199,53],[197,200,49],[202,201,54],[203,202,55],[204,203,56],[205,204,57],[206,205,58],[207,206,59],[208,207,60],[209,208,61],[210,209,62],[211,186,63],[194,211,46],[212,210,64],[213,212,65],[214,213,66],[215,214,67],[216,215,68],[217,216,69],[218,217,70],[219,218,71],[220,219,72],[221,220,73],[222,221,74],[223,222,75],[224,223,76],[225,224,77],[226,225,78],[227,226,79],[230,227,82],[228,229,80],[229,231,81],[231,232,83],[232,277,84],[233,193,85],[234,233,86],[235,236,87],[236,237,88],[237,238,89],[238,239,90],[239,241,91],[240,234,92],[548,240,380],[241,242,93],[242,243,94],[243,244,95],[244,245,96],[245,246,97],[246,247,98],[247,248,99],[248,249,100],[249,250,101],[250,251,102],[251,252,103],[252,253,104],[253,254,105],[254,255,106],[255,256,107],[256,257,108],[257,258,109],[258,259,110],[259,260,111],[260,261,112],[261,262,113],[264,263,116],[265,264,117],[274,265,126],[273,266,125],[267,276,119],[268,267,120],[266,268,118],[262,269,114],[269,271,121],[270,272,122],[271,270,123],[272,273,124],[275,274,127],[276,275,128],[263,230,115],[277,278,129],[278,279,130],[279,554,131],[184,185,192],[191,190,184],[184,192,233],[191,184,233],[192,193,233],[235,191,233],[198,199,228],[199,201,228],[201,202,228],[202,203,228],[203,204,228],[204,205,228],[205,206,228],[206,207,228],[207,208,228],[208,209,228],[209,210,228],[210,212,228],[212,213,228],[213,214,228],[214,215,228],[215,216,228],[216,217,228],[217,218,228],[218,219,228],[219,220,228],[220,221,228],[221,222,228],[222,223,228],[223,224,228],[224,225,228],[225,226,228],[226,227,228],[227,230,228],[231,229,228],[230,277,228],[277,231,228],[277,232,231],[233,234,240],[236,235,233],[237,236,233],[238,237,233],[239,238,233],[241,239,233],[242,241,233],[243,242,233],[244,243,233],[245,244,233],[246,245,233],[247,246,233],[248,247,233],[249,248,233],[250,249,233],[251,250,233],[252,251,233],[233,240,549],[252,233,549],[253,252,549],[254,253,549],[255,254,549],[256,255,549],[257,256,549],[258,257,549],[259,258,549],[260,259,549],[261,260,549],[263,264,556],[264,265,556],[265,274,556],[274,275,556],[276,267,556],[275,276,556],[230,263,277],[279,278,277],[263,555,277],[555,279,277],[280,281,132],[281,282,133],[282,283,134],[283,284,135],[284,286,136],[286,285,138],[287,280,139],[646,287,478],[285,289,137],[289,288,141],[288,290,140],[290,291,142],[291,292,143],[292,293,144],[293,294,145],[294,295,146],[282,281,280],[284,282,280],[284,280,287],[284,283,282],[285,286,284],[288,284,287],[288,287,646],[288,285,284],[288,289,285],[291,290,288],[292,291,288],[293,292,288],[293,288,646],[294,293,646],[298,296,297],[300,296,298],[300,298,299],[296,304,303],[296,305,304],[300,305,296],[300,306,305],[302,300,301],[302,308,300],[300,307,306],[300,308,307],[302,309,308],[302,310,309],[310,316,311],[339,297,296],[338,296,303],[340,298,297],[341,299,298],[342,300,299],[343,301,300],[344,302,301],[345,303,304],[346,304,305],[347,305,306],[348,306,307],[349,307,308],[350,308,309],[351,309,310],[352,310,311],[353,311,312],[314,302,313],[316,302,314],[316,314,315],[302,316,310],[311,316,312],[317,322,321],[319,317,318],[326,317,319],[326,319,320],[355,313,302],[356,314,313],[357,315,314],[358,316,315],[354,312,316],[359,317,321],[360,318,317],[361,319,318],[362,320,319],[317,323,322],[326,323,317],[326,324,323],[326,325,324],[328,329,325],[328,326,327],[328,325,326],[328,330,329],[331,330,328],[331,328,337],[335,328,334],[337,328,335],[331,337,332],[332,337,333],[337,335,336],[363,321,322],[364,322,323],[365,323,324],[366,324,325],[368,326,320],[369,327,326],[370,328,327],[376,334,328],[367,325,329],[371,329,330],[372,330,331],[373,331,332],[374,332,333],[377,335,334],[375,333,337],[378,336,335],[379,337,336],[338,339,296],[339,340,297],[340,341,298],[345,338,303],[341,342,299],[342,343,300],[343,344,301],[344,355,302],[346,345,304],[347,346,305],[348,347,306],[349,348,307],[350,349,308],[351,350,309],[352,351,310],[353,352,311],[354,353,312],[340,339,338],[342,340,338],[342,341,340],[338,345,346],[338,346,347],[342,338,347],[342,347,348],[344,343,342],[344,342,350],[342,348,349],[342,349,350],[344,350,351],[344,351,352],[352,353,358],[355,356,313],[356,357,314],[357,358,315],[358,354,316],[359,360,317],[363,359,321],[360,361,318],[361,362,319],[356,355,344],[358,356,344],[358,357,356],[344,352,358],[353,354,358],[359,363,364],[361,360,359],[368,361,359],[368,362,361],[364,363,322],[365,364,323],[366,365,324],[367,366,325],[362,368,320],[368,369,326],[369,370,327],[370,376,328],[371,367,329],[372,371,330],[373,372,331],[374,373,332],[375,374,333],[376,377,334],[377,378,335],[378,379,336],[379,375,337],[359,364,365],[368,359,365],[368,365,366],[368,366,367],[370,367,371],[370,369,368],[370,368,367],[370,371,372],[373,370,372],[373,379,370],[377,376,370],[379,377,370],[373,374,379],[374,375,379],[379,378,377],[92,381,380],[383,381,113],[114,391,113],[121,396,114],[124,388,122],[120,388,118],[118,388,125],[125,388,124],[123,388,121],[122,388,123],[119,388,120],[114,396,391],[121,388,396],[113,395,394],[113,394,393],[113,384,385],[113,393,413],[113,413,384],[113,392,395],[113,391,392],[381,383,382],[383,113,433],[113,385,433],[115,387,388],[387,131,386],[388,387,390],[390,387,389],[389,387,397],[397,387,398],[398,387,399],[399,387,400],[400,387,401],[401,387,402],[402,387,403],[403,387,404],[404,428,405],[405,428,406],[406,428,407],[407,428,408],[408,428,409],[409,428,410],[410,428,411],[404,387,428],[428,387,427],[411,428,412],[412,428,414],[414,428,415],[415,428,416],[416,428,417],[417,428,418],[418,428,419],[419,428,420],[420,428,421],[421,428,422],[424,428,425],[422,428,423],[423,428,424],[425,428,426],[383,430,429],[383,433,430],[430,432,431],[430,433,432],[432,433,434],[432,434,435],[432,435,436],[432,436,437],[432,437,438],[432,438,439],[432,439,440],[432,440,441],[432,441,442],[432,442,443],[432,443,444],[432,444,445],[432,445,446],[432,446,447],[432,447,448],[432,448,449],[432,449,450],[432,450,451],[432,451,454],[432,454,455],[432,455,456],[432,456,457],[432,457,458],[432,458,459],[432,459,460],[426,428,477],[470,428,469],[477,428,470],[426,477,471],[475,477,474],[474,477,452],[461,477,460],[463,477,461],[464,477,463],[465,477,464],[462,477,465],[467,477,462],[466,477,467],[468,477,466],[452,477,453],[453,477,468],[471,477,472],[472,477,473],[473,477,475],[477,470,476],[548,380,381],[549,381,382],[550,382,383],[551,383,429],[552,384,413],[553,385,384],[555,387,386],[595,427,387],[556,388,390],[557,389,397],[558,390,389],[560,392,391],[562,394,395],[561,393,394],[563,395,392],[559,391,396],[564,396,388],[565,397,398],[566,398,399],[567,399,400],[568,400,401],[569,401,402],[570,402,403],[571,403,404],[572,404,405],[573,405,406],[574,406,407],[575,407,408],[576,408,409],[577,409,410],[578,410,411],[579,411,412],[581,413,393],[580,412,414],[582,414,415],[583,415,416],[584,416,417],[585,417,418],[586,418,419],[587,419,420],[588,420,421],[589,421,422],[590,422,423],[591,423,424],[592,424,425],[593,425,426],[596,428,427],[597,429,430],[598,430,431],[601,433,385],[599,431,432],[600,432,512],[602,434,433],[603,435,434],[604,436,435],[605,437,436],[606,438,437],[607,439,438],[608,440,439],[609,441,440],[610,442,441],[611,443,442],[612,444,443],[613,445,444],[614,446,445],[615,447,446],[616,448,447],[617,449,448],[618,450,449],[619,451,450],[622,454,451],[620,452,453],[621,453,468],[623,455,454],[624,456,455],[625,457,456],[626,458,457],[627,459,458],[628,460,459],[629,461,460],[630,462,465],[631,463,461],[632,464,463],[633,465,464],[636,468,466],[634,466,467],[635,467,462],[594,426,471],[637,469,428],[638,470,469],[639,471,472],[640,472,473],[641,473,475],[643,475,474],[642,474,452],[644,476,470],[645,477,476],[146,479,478],[479,146,487],[479,484,480],[481,506,482],[480,484,481],[481,507,506],[481,509,507],[481,484,509],[479,487,484],[511,484,483],[486,492,491],[484,486,485],[484,492,486],[492,487,489],[489,487,490],[484,487,492],[492,489,488],[505,146,147],[505,147,493],[505,493,494],[487,146,505],[505,494,495],[505,495,496],[505,496,501],[501,496,497],[501,497,500],[500,497,498],[500,498,499],[487,503,502],[487,505,503],[503,505,504],[507,509,508],[509,511,510],[509,484,511],[646,478,479],[647,479,480],[648,480,481],[649,481,482],[650,482,506],[679,511,483],[651,483,484],[652,484,485],[653,485,486],[654,486,491],[656,488,489],[657,489,490],[658,490,487],[659,491,492],[660,492,488],[661,493,147],[662,494,493],[663,495,494],[664,496,495],[673,505,501],[665,497,496],[666,498,497],[667,499,498],[668,500,499],[669,501,500],[670,502,503],[672,504,505],[671,503,504],[655,487,502],[674,506,507],[675,507,508],[676,508,509],[677,509,510],[678,510,511],[432,513,512],[432,460,515],[432,515,513],[513,515,514],[515,524,516],[515,460,530],[460,477,522],[518,477,517],[522,477,518],[460,522,530],[533,522,519],[522,518,520],[515,526,524],[524,526,525],[515,530,526],[526,528,527],[526,530,528],[528,530,529],[530,532,531],[530,540,532],[536,522,533],[530,522,536],[540,536,534],[536,533,535],[530,536,540],[532,540,539],[680,512,513],[681,513,514],[682,514,515],[683,515,516],[685,517,477],[686,518,517],[687,519,522],[688,520,518],[690,522,520],[689,521,523],[684,516,524],[692,524,525],[693,525,526],[694,526,527],[695,527,528],[696,528,529],[697,529,530],[698,530,531],[699,531,532],[701,533,519],[703,535,533],[702,534,536],[704,536,535],[691,523,537],[705,537,538],[706,538,544],[707,539,540],[708,540,534],[700,532,539],[713,545,541],[711,543,542],[709,541,543],[712,544,545],[546,537,523],[546,523,521],[547,538,537],[547,544,538],[543,541,547],[543,547,542],[547,545,544],[547,541,545],[547,537,546],[714,546,521],[710,542,547],[715,547,546],[549,548,381],[550,549,382],[551,550,383],[552,553,384],[554,555,386],[555,595,387],[556,564,388],[558,556,390],[557,558,389],[560,563,392],[559,560,391],[563,562,395],[562,561,394],[564,559,396],[565,557,397],[566,565,398],[567,566,399],[568,567,400],[569,568,401],[570,569,402],[571,570,403],[572,571,404],[573,572,405],[574,573,406],[575,574,407],[576,575,408],[577,576,409],[578,577,410],[579,578,411],[580,579,412],[561,581,393],[581,552,413],[582,580,414],[583,582,415],[584,583,416],[585,584,417],[586,585,418],[587,586,419],[588,587,420],[589,588,421],[590,589,422],[591,590,423],[592,591,424],[593,592,425],[594,593,426],[595,596,427],[596,637,428],[597,551,429],[598,597,430],[553,601,385],[599,598,431],[600,599,432],[601,602,433],[602,603,434],[603,604,435],[604,605,436],[605,606,437],[606,607,438],[607,608,439],[608,609,440],[609,610,441],[610,611,442],[611,612,443],[612,613,444],[613,614,445],[614,615,446],[615,616,447],[616,617,448],[617,618,449],[618,619,450],[619,622,451],[636,621,468],[621,620,453],[622,623,454],[623,624,455],[624,625,456],[625,626,457],[626,627,458],[627,628,459],[628,629,460],[629,631,461],[633,630,465],[630,635,462],[631,632,463],[632,633,464],[634,636,466],[635,634,467],[637,638,469],[638,644,470],[639,594,471],[640,639,472],[641,640,473],[643,641,475],[642,643,474],[620,642,452],[644,645,476],[645,685,477],[240,548,549],[551,261,549],[262,261,559],[269,262,564],[272,270,556],[268,266,556],[266,273,556],[273,272,556],[271,269,556],[270,271,556],[267,268,556],[262,559,564],[269,564,556],[261,562,563],[261,561,562],[261,553,552],[261,581,561],[261,552,581],[261,563,560],[261,560,559],[549,550,551],[551,601,261],[261,601,553],[263,556,555],[555,554,279],[556,558,555],[558,557,555],[557,565,555],[565,566,555],[566,567,555],[567,568,555],[568,569,555],[569,570,555],[570,571,555],[571,572,555],[572,573,596],[573,574,596],[574,575,596],[575,576,596],[576,577,596],[577,578,596],[578,579,596],[572,596,555],[596,595,555],[579,580,596],[580,582,596],[582,583,596],[583,584,596],[584,585,596],[585,586,596],[586,587,596],[587,588,596],[588,589,596],[589,590,596],[592,593,596],[590,591,596],[591,592,596],[593,594,596],[551,597,598],[551,598,601],[598,599,600],[598,600,601],[600,602,601],[600,603,602],[600,604,603],[600,605,604],[600,606,605],[600,607,606],[600,608,607],[600,609,608],[600,610,609],[600,611,610],[600,612,611],[600,613,612],[600,614,613],[600,615,614],[600,616,615],[600,617,616],[600,618,617],[600,619,618],[600,622,619],[600,623,622],[600,624,623],[600,625,624],[600,626,625],[600,627,626],[600,628,627],[594,645,596],[638,637,596],[645,638,596],[594,639,645],[643,642,645],[642,620,645],[629,628,645],[631,629,645],[632,631,645],[633,632,645],[630,633,645],[635,630,645],[634,635,645],[636,634,645],[620,621,645],[621,636,645],[639,640,645],[640,641,645],[641,643,645],[645,644,638],[647,646,479],[648,647,480],[649,648,481],[650,649,482],[651,679,483],[652,651,484],[659,654,491],[653,652,485],[654,653,486],[657,656,489],[658,657,490],[655,658,487],[660,659,492],[656,660,488],[295,661,147],[661,662,493],[662,663,494],[663,664,495],[664,665,496],[665,666,497],[666,667,498],[667,668,499],[668,669,500],[669,673,501],[671,670,503],[672,671,504],[673,672,505],[670,655,502],[674,650,506],[675,674,507],[676,675,508],[677,676,509],[678,677,510],[679,678,511],[294,646,647],[647,655,294],[647,648,652],[649,650,674],[648,649,652],[649,674,675],[649,675,677],[649,677,652],[647,652,655],[679,651,652],[654,659,660],[652,653,654],[652,654,660],[660,657,655],[657,658,655],[652,660,655],[660,656,657],[673,295,294],[673,661,295],[673,662,661],[655,673,294],[673,663,662],[673,664,663],[673,669,664],[669,665,664],[669,668,665],[668,666,665],[668,667,666],[655,670,671],[655,671,673],[671,672,673],[675,676,677],[677,678,679],[677,679,652],[680,600,512],[681,680,513],[682,681,514],[683,682,515],[684,683,516],[685,686,517],[686,688,518],[690,687,522],[688,690,520],[691,689,523],[692,684,524],[693,692,525],[694,693,526],[695,694,527],[696,695,528],[697,696,529],[698,697,530],[699,698,531],[700,699,532],[687,701,519],[701,703,533],[704,702,536],[703,704,535],[705,691,537],[706,705,538],[712,706,544],[708,707,540],[702,708,534],[707,700,539],[709,713,541],[711,709,543],[710,711,542],[713,712,545],[600,680,681],[600,683,628],[600,681,683],[681,682,683],[683,684,692],[683,698,628],[628,690,645],[686,685,645],[690,686,645],[628,698,690],[701,687,690],[690,688,686],[683,692,694],[692,693,694],[683,694,698],[694,695,696],[694,696,698],[696,697,698],[698,699,700],[698,700,708],[704,701,690],[698,704,690],[708,702,704],[704,703,701],[698,708,704],[700,707,708],[689,714,521],[715,710,547],[714,715,546],[714,691,705],[714,689,691],[715,705,706],[715,706,712],[711,715,709],[711,710,715],[715,712,713],[715,713,709],[715,714,705],[720,718,730],[720,730,719],[721,717,716],[721,718,717],[723,721,722],[730,718,721],[730,721,723],[730,723,724],[719,730,725],[726,732,727],[725,732,726],[727,750,728],[727,732,750],[725,730,732],[732,730,731],[758,716,717],[759,717,718],[760,718,720],[761,719,725],[762,720,719],[763,721,716],[764,722,721],[765,723,722],[766,724,723],[767,725,726],[769,727,728],[768,726,727],[770,728,729],[772,730,724],[773,731,730],[794,752,732],[774,732,731],[737,747,735],[751,738,742],[739,747,737],[740,749,739],[738,749,740],[734,743,733],[736,743,734],[735,747,736],[736,747,743],[743,745,744],[743,747,745],[745,747,746],[739,749,747],[747,749,748],[776,734,733],[778,736,734],[777,735,736],[779,737,735],[782,740,739],[781,739,737],[780,738,740],[783,741,742],[784,742,738],[775,733,743],[785,743,744],[786,744,745],[787,745,746],[788,746,747],[789,747,748],[790,748,749],[791,749,756],[728,750,729],[751,742,741],[751,749,738],[753,732,752],[750,732,753],[750,753,754],[749,755,756],[749,751,755],[755,751,757],[771,729,750],[793,751,741],[792,750,754],[795,753,752],[796,754,753],[797,755,757],[798,756,755],[799,757,751],[759,758,717],[760,759,718],[761,762,719],[767,761,725],[762,760,720],[758,763,716],[763,764,721],[764,765,722],[765,766,723],[768,767,726],[769,768,727],[770,769,728],[771,770,729],[766,772,724],[772,773,730],[773,774,731],[774,794,732],[762,772,760],[762,761,772],[763,758,759],[763,759,760],[765,764,763],[772,763,760],[772,765,763],[772,766,765],[761,767,772],[768,769,774],[767,768,774],[769,770,792],[769,792,774],[767,774,772],[774,773,772],[775,776,733],[776,778,734],[778,777,736],[777,779,735],[779,781,737],[781,782,739],[782,780,740],[784,783,742],[780,784,738],[785,775,743],[786,785,744],[787,786,745],[788,787,746],[790,789,748],[789,788,747],[791,790,749],[779,777,789],[793,784,780],[781,779,789],[782,781,791],[780,782,791],[776,775,785],[778,776,785],[777,778,789],[778,785,789],[785,786,787],[785,787,789],[787,788,789],[781,789,791],[789,790,791],[783,793,741],[792,771,750],[793,799,751],[794,795,752],[795,796,753],[796,792,754],[798,791,756],[797,798,755],[799,797,757],[770,771,792],[793,783,784],[793,780,791],[795,794,774],[792,795,774],[792,796,795],[791,798,797],[791,797,793],[797,799,793]]],[[[-9.9,-8.85,4.0],[-8.82096,-9.25713,4.0],[-9.30601,-8.85,4.0],[-9.14641,-9.0047,4.0],[-8.44114,-9.49965,4.0],[-10.7,-7.7,4.0],[-9.9,-7.7,4.0],[-7.52802,-9.94905,4.0],[-7.00036,-10.15316,4.0],[-8.00927,-9.73076,4.0],[-6.42954,-10.34184,4.0],[-5.81907,-10.51392,4.0],[-5.17274,-10.66835,4.0],[-4.49451,-10.80416,4.0],[-3.78857,-10.92053,4.0],[-3.05927,-11.01674,4.0],[-2.31111,-11.09219,4.0],[-1.5487,-11.14642,4.0],[-0.77675,-11.17909,4.0],[-9.9,-8.85,4.4],[-8.82096,-9.25713,4.4],[-9.30601,-8.85,4.4],[-9.14641,-9.0047,4.4],[-8.44114,-9.49965,4.4],[-10.7,-7.7,4.4],[-9.9,-7.7,4.4],[-7.52802,-9.94905,4.4],[-7.00036,-10.15316,4.4],[-8.00927,-9.73076,4.4],[-6.42954,-10.34184,4.4],[-5.81907,-10.51392,4.4],[-5.17274,-10.66835,4.4],[-4.49451,-10.80416,4.4],[-3.78857,-10.92053,4.4],[-3.05927,-11.01674,4.4],[-2.31111,-11.09219,4.4],[-1.5487,-11.14642,4.4],[-0.77675,-11.17909,4.4],[-10.7,0.45,4.0],[-10.66702,1.28951,4.0],[-10.56826,2.12385,4.0],[-10.40436,2.94787,4.0],[-10.1763,3.75648,4.0],[-9.88551,4.54471,4.0],[-9.53377,5.3077,4.0],[-9.12325,6.04073,4.0],[-8.65648,6.7393,4.0],[-8.13634,7.39909,4.0],[-7.56604,8.01604,4.0],[-6.94909,8.58634,4.0],[-6.2893,9.10648,4.0],[-5.59073,9.57325,4.0],[-4.8577,9.98377,4.0],[-4.09471,10.33551,4.0],[-3.30648,10.6263,4.0],[-2.49787,10.85436,4.0],[-1.67385,11.01826,4.0],[-0.83951,11.11702,4.0],[-10.7,0.45,4.4],[-10.66702,1.28951,4.4],[-10.56826,2.12385,4.4],[-10.40436,2.94787,4.4],[-10.1763,3.75648,4.4],[-9.88551,4.54471,4.4],[-9.53377,5.3077,4.4],[-9.12325,6.04073,4.4],[-8.65648,6.7393,4.4],[-8.13634,7.39909,4.4],[-7.56604,8.01604,4.4],[-6.94909,8.58634,4.4],[-6.2893,9.10648,4.4],[-5.59073,9.57325,4.4],[-4.8577,9.98377,4.4],[-4.09471,10.33551,4.4],[-3.30648,10.6263,4.4],[-2.49787,10.85436,4.4],[-1.67385,11.01826,4.4],[-0.83951,11.11702,4.4],[0.0,-11.19,4.0],[0.77675,-11.17909,4.0],[1.5487,-11.14642,4.0],[2.31111,-11.09219,4.0],[3.05927,-11.01674,4.0],[3.78857,-10.92053,4.0],[4.49451,-10.80416,4.0],[5.17274,-10.66835,4.0],[5.81907,-10.51392,4.0],[6.42954,-10.34184,4.0],[7.00036,-10.15316,4.0],[7.52802,-9.94905,4.0],[8.00927,-9.73076,4.0],[8.44114,-9.49965,4.0],[8.82096,-9.25713,4.0],[9.14641,-9.0047,4.0],[9.30601,-8.85,4.0],[9.9,-8.85,4.0],[9.9,-7.7,4.0],[10.7,-7.7,4.0],[0.0,-11.19,4.4],[0.77675,-11.17909,4.4],[1.5487,-11.14642,4.4],[2.31111,-11.09219,4.4],[3.05927,-11.01674,4.4],[3.78857,-10.92053,4.4],[4.49451,-10.80416,4.4],[5.17274,-10.66835,4.4],[5.81907,-10.51392,4.4],[6.42954,-10.34184,4.4],[7.00036,-10.15316,4.4],[7.52802,-9.94905,4.4],[8.00927,-9.73076,4.4],[8.44114,-9.49965,4.4],[8.82096,-9.25713,4.4],[9.14641,-9.0047,4.4],[9.30601,-8.85,4.4],[9.9,-8.85,4.4],[9.9,-7.7,4.4],[10.7,-7.7,4.4],[0.0,11.15,4.0],[0.83951,11.11702,4.0],[1.67385,11.01826,4.0],[2.49787,10.85436,4.0],[3.30648,10.6263,4.0],[4.09471,10.33551,4.0],[4.8577,9.98377,4.0],[10.7,0.45,4.0],[10.66702,1.28951,4.0],[10.56826,2.12385,4.0],[10.40436,2.94787,4.0],[10.1763,3.75648,4.0],[9.88551,4.54471,4.0],[9.53377,5.3077,4.0],[7.56604,8.01604,4.0],[5.59073,9.57325,4.0],[6.2893,9.10648,4.0],[6.94909,8.58634,4.0],[8.65648,6.7393,4.0],[9.12325,6.04073,4.0],[8.13634,7.39909,4.0],[0.0,11.15,4.4],[0.83951,11.11702,4.4],[1.67385,11.01826,4.4],[2.49787,10.85436,4.4],[3.30648,10.6263,4.4],[4.09471,10.33551,4.4],[4.8577,9.98377,4.4],[10.7,0.45,4.4],[10.66702,1.28951,4.4],[10.56826,2.12385,4.4],[10.40436,2.94787,4.4],[10.1763,3.75648,4.4],[9.88551,4.54471,4.4],[9.53377,5.3077,4.4],[7.56604,8.01604,4.4],[5.59073,9.57325,4.4],[6.2893,9.10648,4.4],[6.94909,8.58634,4.4],[8.65648,6.7393,4.4],[9.12325,6.04073,4.4],[8.13634,7.39909,4.4]],[[6,2,0],[2,9,1],[2,1,3],[6,9,2],[1,9,4],[9,8,7],[9,11,8],[6,11,9],[8,11,10],[38,78,6],[19,0,2],[20,1,4],[21,2,3],[22,3,1],[23,4,9],[24,5,6],[25,6,0],[28,9,7],[26,7,8],[27,8,10],[29,10,11],[30,11,12],[38,6,5],[58,38,5],[11,13,12],[6,78,11],[11,15,13],[13,15,14],[11,78,15],[15,17,16],[15,78,17],[17,78,18],[31,12,13],[32,13,14],[33,14,15],[34,15,16],[35,16,17],[36,17,18],[37,18,78],[19,25,0],[21,19,2],[20,22,1],[22,21,3],[23,20,4],[28,23,9],[25,24,6],[26,28,7],[27,26,8],[29,27,10],[30,29,11],[31,30,12],[25,19,21],[21,20,28],[21,22,20],[25,21,28],[20,23,28],[28,26,27],[28,27,30],[25,28,30],[27,29,30],[58,25,98],[24,58,5],[58,24,25],[32,31,13],[33,32,14],[34,33,15],[35,34,16],[36,35,17],[37,36,18],[98,37,78],[30,31,32],[25,30,98],[30,32,34],[32,33,34],[30,34,98],[34,35,36],[34,36,98],[36,37,98],[40,38,39],[42,38,40],[42,40,41],[46,38,42],[44,42,43],[46,42,44],[59,39,38],[60,40,39],[61,41,40],[62,42,41],[63,43,42],[64,44,43],[46,44,45],[48,46,47],[54,38,46],[50,46,48],[50,48,49],[54,46,50],[52,50,51],[65,45,44],[66,46,45],[67,47,46],[68,48,47],[69,49,48],[70,50,49],[71,51,50],[38,54,125],[54,50,52],[54,52,53],[56,54,55],[118,54,56],[118,56,57],[72,52,51],[73,53,52],[74,54,53],[75,55,54],[76,56,55],[77,57,56],[139,118,57],[58,59,38],[59,60,39],[60,61,40],[61,62,41],[62,63,42],[63,64,43],[64,65,44],[60,59,58],[62,60,58],[62,61,60],[66,62,58],[64,63,62],[66,64,62],[65,66,45],[66,67,46],[67,68,47],[68,69,48],[69,70,49],[70,71,50],[66,65,64],[68,67,66],[74,66,58],[70,68,66],[70,69,68],[74,70,66],[72,71,70],[58,146,74],[71,72,51],[72,73,52],[73,74,53],[74,75,54],[75,76,55],[76,77,56],[77,139,57],[74,72,70],[74,73,72],[76,75,74],[139,76,74],[139,77,76],[78,80,79],[78,82,80],[80,82,81],[78,86,82],[82,84,83],[82,86,84],[84,86,85],[78,96,86],[98,78,79],[99,79,80],[100,80,81],[101,81,82],[102,82,83],[103,83,84],[104,84,85],[38,125,78],[86,88,87],[86,90,88],[88,90,89],[86,96,90],[78,125,96],[90,92,91],[90,94,92],[92,94,93],[90,96,94],[94,96,95],[105,85,86],[106,86,87],[107,87,88],[108,88,89],[109,89,90],[110,90,91],[111,91,92],[112,92,93],[113,93,94],[114,94,95],[115,95,96],[116,96,97],[96,125,97],[117,97,125],[99,98,79],[100,99,80],[101,100,81],[102,101,82],[103,102,83],[104,103,84],[105,104,85],[98,99,100],[98,100,102],[100,101,102],[98,102,106],[102,103,104],[102,104,106],[104,105,106],[98,106,116],[58,98,146],[106,105,86],[107,106,87],[108,107,88],[109,108,89],[110,109,90],[111,110,91],[112,111,92],[113,112,93],[114,113,94],[115,114,95],[116,115,96],[117,116,97],[106,107,108],[106,108,110],[108,109,110],[106,110,116],[98,116,146],[110,111,112],[110,112,114],[112,113,114],[110,114,116],[114,115,116],[146,117,125],[116,117,146],[122,54,118],[120,118,119],[122,118,120],[134,54,122],[122,120,121],[125,54,134],[124,122,123],[134,122,124],[140,119,118],[141,120,119],[142,121,120],[143,122,121],[144,123,122],[154,133,124],[145,124,123],[125,127,126],[125,129,127],[125,134,129],[127,129,128],[129,131,130],[129,136,131],[146,125,126],[147,126,127],[148,127,128],[149,128,129],[150,129,130],[151,130,131],[152,131,137],[136,134,132],[134,124,133],[132,134,135],[129,134,136],[131,136,137],[136,132,138],[159,138,132],[153,132,135],[155,134,133],[156,135,134],[157,136,138],[158,137,136],[139,140,118],[140,141,119],[141,142,120],[142,143,121],[143,144,122],[144,145,123],[145,154,124],[143,139,74],[141,140,139],[143,141,139],[155,143,74],[143,142,141],[146,155,74],[145,144,143],[155,145,143],[147,146,126],[148,147,127],[149,148,128],[150,149,129],[151,150,130],[152,151,131],[146,147,148],[146,148,150],[146,150,155],[148,149,150],[150,151,152],[150,152,157],[153,159,132],[154,155,133],[155,156,134],[156,153,135],[158,152,137],[157,158,136],[159,157,138],[157,153,155],[155,154,145],[153,156,155],[150,157,155],[152,158,157],[157,159,153]]],[[[-16.53875,-15.825,0.0],[-16.39704,-16.03708,0.0],[-16.03708,-16.39704,0.0],[-15.825,-16.53875,0.0],[-16.22886,-16.22886,0.0],[-16.65157,-15.59623,0.0],[-16.73355,-15.3547,0.0],[-16.78332,-15.10453,0.0],[-16.8,-14.85,0.0],[-15.59623,-16.65157,0.0],[-15.3547,-16.73355,0.0],[-15.10453,-16.78332,0.0],[-14.85,-16.8,0.0],[-16.53875,-15.825,1.2],[-16.39704,-16.03708,1.2],[-16.03708,-16.39704,1.2],[-15.825,-16.53875,1.2],[-16.22886,-16.22886,1.2],[-16.65157,-15.59623,1.2],[-16.73355,-15.3547,1.2],[-16.78332,-15.10453,1.2],[-16.8,-14.85,1.2],[-15.59623,-16.65157,1.2],[-15.3547,-16.73355,1.2],[-15.10453,-16.78332,1.2],[-14.85,-16.8,1.2],[-16.8,14.85,0.0],[-16.78332,15.10453,0.0],[-16.73355,15.3547,0.0],[-16.65157,15.59623,0.0],[-16.53875,15.825,0.0],[-16.39704,16.03708,0.0],[-16.22886,16.22886,0.0],[-16.03708,16.39704,0.0],[-15.825,16.53875,0.0],[-15.59623,16.65157,0.0],[-15.3547,16.73355,0.0],[-15.10453,16.78332,0.0],[-14.85,16.8,0.0],[-16.8,14.85,1.2],[-16.78332,15.10453,1.2],[-16.73355,15.3547,1.2],[-16.65157,15.59623,1.2],[-16.53875,15.825,1.2],[-16.39704,16.03708,1.2],[-16.22886,16.22886,1.2],[-16.03708,16.39704,1.2],[-15.825,16.53875,1.2],[-15.59623,16.65157,1.2],[-15.3547,16.73355,1.2],[-15.10453,16.78332,1.2],[-14.85,16.8,1.2],[14.85,-16.8,0.0],[15.10453,-16.78332,0.0],[15.3547,-16.73355,0.0],[15.59623,-16.65157,0.0],[15.825,-16.53875,0.0],[16.03708,-16.39704,0.0],[16.22886,-16.22886,0.0],[16.39704,-16.03708,0.0],[16.53875,-15.825,0.0],[16.65157,-15.59623,0.0],[16.73355,-15.3547,0.0],[16.78332,-15.10453,0.0],[16.8,-14.85,0.0],[14.85,-16.8,1.2],[15.10453,-16.78332,1.2],[15.3547,-16.73355,1.2],[15.59623,-16.65157,1.2],[15.825,-16.53875,1.2],[16.03708,-16.39704,1.2],[16.22886,-16.22886,1.2],[16.39704,-16.03708,1.2],[16.53875,-15.825,1.2],[16.65157,-15.59623,1.2],[16.73355,-15.3547,1.2],[16.78332,-15.10453,1.2],[16.8,-14.85,1.2],[14.85,16.8,0.0],[15.10453,16.78332,0.0],[15.3547,16.73355,0.0],[15.59623,16.65157,0.0],[16.8,14.85,0.0],[16.78332,15.10453,0.0],[16.73355,15.3547,0.0],[16.65157,15.59623,0.0],[16.22886,16.22886,0.0],[15.825,16.53875,0.0],[16.03708,16.39704,0.0],[16.39704,16.03708,0.0],[16.53875,15.825,0.0],[14.85,16.8,1.2],[15.10453,16.78332,1.2],[15.3547,16.73355,1.2],[15.59623,16.65157,1.2],[16.8,14.85,1.2],[16.78332,15.10453,1.2],[16.73355,15.3547,1.2],[16.65157,15.59623,1.2],[16.22886,16.22886,1.2],[15.825,16.53875,1.2],[16.03708,16.39704,1.2],[16.39704,16.03708,1.2],[16.53875,15.825,1.2]],[[5,1,0],[5,2,1],[2,9,3],[1,2,4],[7,5,6],[2,11,9],[9,11,10],[14,1,4],[13,0,1],[17,4,2],[15,2,3],[18,5,0],[19,6,5],[20,7,6],[21,8,7],[16,3,9],[22,9,10],[23,10,11],[24,11,12],[26,5,7],[26,2,5],[26,7,8],[2,54,11],[11,52,12],[25,12,52],[26,54,2],[17,14,4],[14,13,1],[15,17,2],[16,15,3],[18,19,5],[13,18,0],[19,20,6],[20,21,7],[22,16,9],[23,22,10],[24,23,11],[25,24,12],[18,13,14],[18,14,15],[15,16,22],[14,17,15],[20,19,18],[15,22,24],[22,23,24],[21,39,8],[39,20,18],[39,18,15],[39,21,20],[15,24,67],[24,25,65],[39,15,67],[39,26,8],[28,26,27],[30,26,28],[30,28,29],[32,30,31],[34,30,32],[34,32,33],[38,30,34],[36,34,35],[38,34,36],[38,36,37],[40,27,26],[41,28,27],[42,29,28],[43,30,29],[44,31,30],[45,32,31],[46,33,32],[47,34,33],[48,35,34],[49,36,35],[50,37,36],[51,38,37],[89,26,30],[89,30,38],[39,40,26],[40,41,27],[41,42,28],[42,43,29],[43,44,30],[44,45,31],[45,46,32],[46,47,33],[47,48,34],[48,49,35],[49,50,36],[50,51,37],[41,40,39],[43,41,39],[43,42,41],[45,44,43],[47,45,43],[47,46,45],[51,47,43],[49,48,47],[51,49,47],[51,50,49],[51,91,38],[102,43,39],[102,51,43],[11,54,52],[52,54,53],[54,56,55],[54,58,56],[56,58,57],[54,62,58],[58,60,59],[58,62,60],[60,62,61],[62,64,63],[65,52,53],[66,53,54],[67,54,55],[68,55,56],[69,56,57],[70,57,58],[71,58,59],[72,59,60],[73,60,61],[74,61,62],[75,62,63],[76,63,64],[54,89,62],[62,83,64],[77,64,82],[65,25,52],[24,65,67],[66,65,53],[67,66,54],[68,67,55],[69,68,56],[70,69,57],[71,70,58],[72,71,59],[73,72,60],[74,73,61],[75,74,62],[76,75,63],[77,76,64],[65,66,67],[67,68,69],[67,69,71],[69,70,71],[67,71,75],[71,72,73],[71,73,75],[73,74,75],[75,76,77],[67,75,102],[75,77,96],[26,89,54],[79,38,78],[81,38,79],[89,38,81],[91,78,38],[64,83,82],[62,89,83],[81,79,80],[83,85,84],[83,89,85],[89,88,86],[88,81,87],[89,81,88],[85,89,90],[92,79,78],[93,80,79],[94,81,80],[100,87,81],[95,82,83],[96,83,84],[97,84,85],[98,85,90],[101,88,87],[99,86,88],[103,90,89],[102,89,86],[39,67,102],[92,91,51],[94,92,51],[102,94,51],[95,77,82],[77,95,96],[75,96,102],[91,92,78],[92,93,79],[93,94,80],[94,100,81],[96,95,83],[97,96,84],[103,98,90],[98,97,85],[100,101,87],[101,99,88],[102,103,89],[99,102,86],[94,93,92],[96,97,98],[96,98,102],[102,99,101],[101,100,94],[102,101,94],[98,103,102]]]];
export function download(url, code, split=false) {
  const box=scatolina(url,parts,qrcode,fflate);
  const bytes=split ? box.split() : box.file();
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([bytes],{type:split?'application/zip':'model/3mf'}));
  link.download='Scatolina-'+String(code).replace(/[^a-zA-Z0-9_-]/g,'_')+(split?'.zip':'.3mf');
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
